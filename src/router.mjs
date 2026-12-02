import http from "node:http";
import { CircuitBreaker } from "./circuit.mjs";
import { ResponseCache } from "./cache.mjs";
import { inspectAndScrubMessages } from "./guard.mjs";
import { appendShadowRecord } from "./shadow.mjs";

async function callUpstream(provider, body) {
  const started = Date.now();
  const headers = { "content-type": "application/json" };
  const key = provider.apiKey || (provider.apiKeyEnv ? process.env[provider.apiKeyEnv] : "");
  if (key) headers.authorization = `Bearer ${key}`;

  const payload = { ...body, model: provider.model || body.model };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), provider.timeoutMs || 15000);
  try {
    const res = await fetch(`${provider.baseUrl.replace(/\/+$/, "")}/v1/chat/completions`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch { /* ignore */ }
    return { ok: res.ok, status: res.status, data: json, raw: text, latencyMs: Date.now() - started };
  } finally {
    clearTimeout(timer);
  }
}

export function createRouterServer(config = {}) {
  const providers = config.providers || [];
  const circuit = new CircuitBreaker(config.failureThreshold ?? 2, config.cooldownMs ?? 30000);
  const cache = new ResponseCache(config.cacheTtlMs ?? 60000);
  const maxCostUsd = config.maxCostUsd ?? Infinity;
  let totalCostUsd = 0;
  const shadowTasks = new Set();

  function estimateCost(provider, respData, body) {
    const tokens = respData?.usage?.total_tokens ?? Math.max(10, Math.round(JSON.stringify(body).length / 4));
    return (tokens / 1000) * (provider.costPer1kTokens ?? 0.002);
  }

  const server = http.createServer(async (req, res) => {
    if (req.method === "GET" && req.url === "/health") {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: true, totalCostUsd, circuits: circuit.snapshot() }));
      return;
    }
    if (req.method !== "POST" || req.url !== "/v1/chat/completions") {
      res.writeHead(404, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: "Not found" }));
      return;
    }

    const chunks = [];
    for await (const c of req) chunks.push(c);
    let body;
    try {
      body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    } catch {
      res.writeHead(400, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: "Invalid JSON" }));
      return;
    }

    // Upstream replies are buffered and parsed as one JSON document, so an SSE stream can't be relayed.
    if (body?.stream) {
      res.writeHead(400, { "content-type": "application/json" });
      res.end(JSON.stringify({
        error: {
          message: "routefall does not support streaming responses; resend the request without \"stream\": true.",
          type: "invalid_request_error",
          param: "stream",
          code: null,
        },
      }));
      return;
    }

    if (totalCostUsd >= maxCostUsd) {
      res.writeHead(429, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: "routefall budget cap exceeded", totalCostUsd, maxCostUsd }));
      return;
    }

    const scrubbed = inspectAndScrubMessages(body.messages || [], Boolean(config.scrubInjections));
    body.messages = scrubbed.messages;

    const cached = cache.get(body);
    if (cached) {
      res.writeHead(200, { "content-type": "application/json", "x-routefall-cache": "hit" });
      res.end(JSON.stringify(cached));
      return;
    }

    let chosen = null;
    let lastErr = null;
    for (const p of providers) {
      if (circuit.isOpen(p.name)) continue;
      try {
        const out = await callUpstream(p, body);
        if (out.ok && out.data) {
          circuit.recordSuccess(p.name);
          chosen = { provider: p, out };
          break;
        }
        circuit.recordFailure(p.name);
        lastErr = `Provider ${p.name} returned HTTP ${out.status}`;
      } catch (err) {
        circuit.recordFailure(p.name);
        lastErr = err.message || String(err);
      }
    }

    if (!chosen) {
      res.writeHead(502, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: "All upstream providers failed or circuits open", detail: lastErr }));
      return;
    }

    totalCostUsd += estimateCost(chosen.provider, chosen.out.data, body);
    cache.set(body, chosen.out.data);

    if (config.shadowProvider) {
      const task = (async () => {
        try {
          const sh = await callUpstream(config.shadowProvider, body);
          appendShadowRecord(config.shadowLogPath || "shadow.jsonl", {
            primaryProvider: chosen.provider.name,
            shadowProvider: config.shadowProvider.name,
            primaryLatencyMs: chosen.out.latencyMs,
            shadowLatencyMs: sh.latencyMs,
            shadowOk: sh.ok,
          });
        } catch {
          appendShadowRecord(config.shadowLogPath || "shadow.jsonl", {
            primaryProvider: chosen.provider.name,
            shadowProvider: config.shadowProvider.name,
            primaryLatencyMs: chosen.out.latencyMs,
            shadowLatencyMs: 0,
            shadowOk: false,
          });
        }
      })();
      shadowTasks.add(task);
      task.finally(() => shadowTasks.delete(task));
    }

    res.writeHead(200, {
      "content-type": "application/json",
      "x-routefall-provider": chosen.provider.name,
      "x-routefall-warnings": String(scrubbed.warnings.length),
    });
    res.end(JSON.stringify(chosen.out.data));
  });

  server.waitForShadow = () => Promise.all([...shadowTasks]);
  return server;
}
