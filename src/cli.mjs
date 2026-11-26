import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRouterServer } from "./router.mjs";
import { summarizeShadowLog } from "./shadow.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_VERSION = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../package.json"), "utf8")).version;

export async function main(argv, io = { stdout: process.stdout, stderr: process.stderr }) {
  if (argv.length === 0 || argv.includes("-h") || argv.includes("--help")) {
    io.stdout.write(`routefall v${PKG_VERSION} — Resilient LLM router with circuit breakers & shadow eval

Usage:
  routefall start --config <routefall.json> [--port 8788] [--max-cost-usd N] [--scrub-injections]
  routefall check --config <routefall.json> [--json]
  routefall stats <shadow.jsonl> [--json]
`);
    return 0;
  }
  if (argv.includes("-v") || argv.includes("--version")) {
    io.stdout.write(`${PKG_VERSION}\n`);
    return 0;
  }

  const sub = argv[0];
  const rest = argv.slice(1);
  const getFlag = (name) => {
    const idx = rest.indexOf(name);
    return idx !== -1 && rest[idx + 1] ? rest[idx + 1] : null;
  };

  if (sub === "check") {
    const cfgPath = getFlag("--config");
    if (!cfgPath) { io.stderr.write("Missing --config\n"); return 2; }
    const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
    const report = { valid: Array.isArray(cfg.providers) && cfg.providers.length > 0, providers: (cfg.providers || []).map((p) => p.name), hasShadow: Boolean(cfg.shadowProvider) };
    io.stdout.write(rest.includes("--json") ? JSON.stringify(report, null, 2) + "\n" : `Valid: ${report.valid} | Providers: ${report.providers.join(", ")}\n`);
    return report.valid ? 0 : 1;
  }

  if (sub === "stats") {
    const file = rest.find((a) => !a.startsWith("-"));
    if (!file) { io.stderr.write("Missing <shadow.jsonl>\n"); return 2; }
    const sum = summarizeShadowLog(file);
    io.stdout.write(JSON.stringify(sum, null, 2) + "\n");
    return 0;
  }

  if (sub === "start") {
    const cfgPath = getFlag("--config");
    if (!cfgPath) { io.stderr.write("Missing --config\n"); return 2; }
    const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
    const port = Number(getFlag("--port") || cfg.port || 8788);
    if (getFlag("--max-cost-usd")) cfg.maxCostUsd = Number(getFlag("--max-cost-usd"));
    if (rest.includes("--scrub-injections")) cfg.scrubInjections = true;
    const srv = createRouterServer(cfg);
    await new Promise((resolve) => srv.listen(port, "127.0.0.1", resolve));
    io.stdout.write(`routefall listening on http://127.0.0.1:${port}\n`);
    return 0;
  }

  io.stderr.write(`Unknown command: ${sub}\n`);
  return 2;
}
