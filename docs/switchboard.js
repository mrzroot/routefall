// Interactive Circuit-Breaker & Failover Topology Simulator matching
// src/router.mjs, src/circuit.mjs, src/cache.mjs, src/guard.mjs, and src/shadow.mjs.

const I18N = {
  en: {
    skip: "Skip to content",
    portBadge: "POST /v1/chat/completions · :8788",
    eyebrow: "OPENAI-COMPATIBLE FAILOVER ROUTER · NODE 18+ ESM",
    heroTitle: "Failover Traffic Switchboard for Resilient LLM Apps",
    heroLead: "When an upstream LLM API times out, hits rate limits, or drops behind regional outages, routefall trips its circuit breaker, fails over across configured providers or local Ollama, caches deterministic temperature=0 replies, enforces --max-cost-usd, scrubs prompt injections, and logs shadow eval latency.",
    ctaSim: "Dispatch Live Traffic",
    ctaRepo: "Source & Config",
    sbTitle: "LIVE FAILOVER & CIRCUIT-BREAKER SWITCHBOARD (SIMULATION)",
    btnSend: "Send Request",
    btnStream: "Send stream:true (400)",
    btnCooldown: "Advance +30s Cooldown",
    btnReset: "Reset Router",
    optTemp0: "temperature = 0 (cacheable)",
    optInjection: "Include prompt injection",
    optShadow: "Shadow eval mirror",
    logTitle: "Router Dispatch & Shadow Trace",
    p1Title: "Circuit Breakers",
    p1Desc: "Trips OPEN after failureThreshold (default 2) consecutive upstream errors or HTTP >= 500/429 and recovers after cooldownMs (default 30s).",
    p2Title: "Exact TTL Cache",
    p2Desc: "SHA-256 caches temperature=0 requests across model, messages, max_tokens, top_p, and tools (ignoring only user ID) with x-routefall-cache: hit.",
    p3Title: "Budget & Injection Guard",
    p3Desc: "Returns HTTP 429 once totalCostUsd reaches --max-cost-usd and optionally scrubs prompt injection phrases with [REDACTED_INJECTION].",
    p4Title: "Async Shadow Eval",
    p4Desc: "Mirrors successful calls to shadowProvider in the background, writing shadow.jsonl for routefall stats latency comparison.",
    cfgTitle: "routefall.json Configuration & Endpoints",
    scopeTitle: "Verified Scope & Limitations",
    scope1: "Failover depends on the providers you configure in routefall.json (e.g. cloud API + backup proxy + local Ollama); routefall itself does not bypass network blocks without a reachable upstream.",
    scope2: "Streaming (stream: true) is explicitly rejected with HTTP 400 invalid_request_error because responses are buffered as one JSON payload for cache keying and cost tracking.",
    scope3: "Interactive switchboard above simulates router.mjs, circuit.mjs, cache.mjs, and guard.mjs in-browser without making external API calls.",
    footLeft: "routefall v1.0.0 · Built by Mohammadreza Zare (mrzroot)",
    footPortfolio: "MRZ Ecosystem",
    footRepo: "GitHub Repository",
    themeLabels: { dark: "Dark", light: "Light", system: "System" }
  },
  fa: {
    skip: "پرش به محتوا",
    portBadge: "POST /v1/chat/completions · :8788",
    eyebrow: "مسیریاب خطاپذیر سازگار با OpenAI · NODE 18+ ESM",
    heroTitle: "تابلوی مسیریابی و قطع‌کنندهٔ مدار برای سرویس‌های LLM",
    heroLead: "وقتی یک سرویس‌دهندهٔ LLM از دسترس خارج می‌شود یا محدودیت نرخ می‌خورد، routefall کلید Circuit Breaker را باز می‌کند، درخواست را به ارائه‌دهندهٔ پشتیبان یا Ollama محلی می‌سپارد، پاسخ‌های temperature=0 را کش می‌کند، سقف هزینهٔ --max-cost-usd را اعمال می‌کند و ارزیابی سایه می‌گیرد.",
    ctaSim: "ارسال ترافیک آزمایشی",
    ctaRepo: "کد منبع و پیکربندی",
    sbTitle: "تابلوی زندهٔ Failover و Circuit Breaker (شبیه‌سازی)",
    btnSend: "ارسال درخواست",
    btnStream: "ارسال stream:true ‏(400)",
    btnCooldown: "عبور ۳۰ ثانیه Cooldown",
    btnReset: "بازنشانی روتر",
    optTemp0: "temperature = 0 (قابل کش)",
    optInjection: "شامل Prompt Injection",
    optShadow: "آینه‌سازی Shadow Eval",
    logTitle: "ثبت مسیریابی روتر و ارزیابی سایه",
    p1Title: "مدارشکن (Circuit Breaker)",
    p1Desc: "پس از ۲ خطای پیاپی (failureThreshold)، مدار provider را برای cooldownMs (پیش‌فرض ۳۰ ثانیه) باز می‌کند تا درخواست‌ها معطل نشوند.",
    p2Title: "کش دقیق SHA-256",
    p2Desc: "درخواست‌های temperature=0 را بر اساس کل بدنه جز شناسهٔ user کش می‌کند (شامل max_tokens، top_p و tools) و هدر x-routefall-cache: hit می‌دهد.",
    p3Title: "سقف بودجه و نگهبان تزریق",
    p3Desc: "با رسیدن هزینه به --max-cost-usd کد HTTP 429 برمی‌گرداند و در صورت فعال‌بودن، عبارات تزریق دستور را با [REDACTED_INJECTION] پاک‌سازی می‌کند.",
    p4Title: "ارزیابی سایهٔ ناهمگام",
    p4Desc: "درخواست موفق را در پس‌زمینه به shadowProvider می‌فرستد و آمار تاخیر را در shadow.jsonl برای دستور routefall stats ذخیره می‌کند.",
    cfgTitle: "پیکربندی routefall.json و مسیرهای API",
    scopeTitle: "محدودهٔ واقعی و محدودیت‌های مستند",
    scope1: "تاب‌آوری در برابر قطعی به ارائه‌دهندگانی وابسته است که در routefall.json تعریف می‌کنید (مثلاً API ابری + پشتیبان + Ollama محلی).",
    scope2: "حالت stream: true عمداً با خطای HTTP 400 رد می‌شود چون روتر پاسخ JSON کامل را برای محاسبهٔ هزینه و کش بافر می‌کند.",
    scope3: "تابلوی تعاملی بالا منطق router.mjs، circuit.mjs، cache.mjs و guard.mjs را بدون تماس با API خارجی در مرورگر شبیه‌سازی می‌کند.",
    footLeft: "routefall v1.0.0 · ساختهٔ محمدرضا زارع (mrzroot)",
    footPortfolio: "اکوسیستم MRZ",
    footRepo: "مخزن گیت‌هاب",
    themeLabels: { dark: "تاریک", light: "روشن", system: "سیستم" }
  }
};

const providers = [
  { name: "primary-openai", failures: 0, open: false, forceOutage: false, costPerReq: 0.04, latency: 290 },
  { name: "backup-gateway", failures: 0, open: false, forceOutage: false, costPerReq: 0.03, latency: 410 },
  { name: "local-ollama", failures: 0, open: false, forceOutage: false, costPerReq: 0.00, latency: 620 }
];

let totalCost = 0;
const MAX_COST = 0.25;
let cacheKeys = new Set();
let logs = [];
let packetAnim = null;

const mqDark = window.matchMedia("(prefers-color-scheme: dark)");
const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
const cssVar = (n, fb) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || fb;

function getLang() { return document.documentElement.lang === "fa" ? "fa" : "en"; }

function applyTheme(mode) {
  const valid = mode === "dark" || mode === "light" || mode === "system" ? mode : "system";
  try { localStorage.setItem("mrz-theme", valid); } catch {}
  const resolved = valid === "system" ? (mqDark.matches ? "dark" : "light") : valid;
  document.documentElement.dataset.theme = resolved;
  document.documentElement.dataset.themeMode = valid;
  document.querySelectorAll("[data-theme-choice]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.themeChoice === valid));
  });
}

function applyLang(lang) {
  const next = lang === "fa" ? "fa" : "en";
  try { localStorage.setItem("mrz-lang", next); } catch {}
  document.documentElement.lang = next;
  document.documentElement.dir = next === "fa" ? "rtl" : "ltr";
  const dict = I18N[next];
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const k = el.dataset.i18n;
    if (dict[k]) el.textContent = dict[k];
  });
  document.querySelectorAll("[data-theme-choice]").forEach((btn) => {
    btn.textContent = dict.themeLabels[btn.dataset.themeChoice];
  });
  document.querySelectorAll("[data-lang-choice]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.langChoice === next));
  });
  document.querySelectorAll("a[data-eco]").forEach((a) => {
    const base = a.dataset.ecoBase || a.getAttribute("href").split("?")[0];
    a.dataset.ecoBase = base;
    a.setAttribute("href", `${base}?lang=${next}`);
  });
  try {
    const u = new URL(location.href);
    u.searchParams.set("lang", next);
    history.replaceState(null, "", u.toString());
  } catch {}
}

function renderSwitchboardState() {
  document.getElementById("budgetPill").textContent = `Cost: $${totalCost.toFixed(2)} / $${MAX_COST.toFixed(2)}`;
  document.getElementById("cachePill").textContent = `Cache entries: ${cacheKeys.size}`;

  const rows = document.getElementById("providerRows");
  rows.innerHTML = providers.map((p, idx) => {
    const cls = p.open ? "open" : (p.forceOutage ? "cooldown" : "closed");
    const label = p.open ? `OPEN (${p.failures} err)` : (p.forceOutage ? "OUTAGE ARMED" : "CLOSED (healthy)");
    const btnText = p.forceOutage ? "Restore" : "Trip Outage";
    return `
      <div class="prov-row">
        <div>
          <strong class="mono">${p.name}</strong>
          <span style="color:var(--muted);font-size:0.76rem"> · ${p.latency}ms</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          <span class="state-tag ${cls}">${label}</span>
          <button type="button" class="small-btn" data-toggle-outage="${idx}">${btnText}</button>
        </div>
      </div>
    `;
  }).join("");

  rows.querySelectorAll("[data-toggle-outage]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = providers[Number(btn.dataset.toggleOutage)];
      p.forceOutage = !p.forceOutage;
      if (!p.forceOutage) { p.open = false; p.failures = 0; }
      renderSwitchboardState();
    });
  });

  const feed = document.getElementById("logFeed");
  feed.innerHTML = logs.slice(0, 8).map((item) =>
    `<div class="log-entry ${item.kind}">${item.text}</div>`
  ).join("");
}

function addLog(kind, text) {
  logs.unshift({ kind, text });
  if (logs.length > 20) logs.pop();
}

function dispatchRequest(stream = false) {
  const temp0 = document.getElementById("optTemp0").checked;
  const hasInj = document.getElementById("optInj").checked;
  const shadow = document.getElementById("optShadow").checked;

  if (stream) {
    addLog("err", "400 invalid_request_error · stream:true rejected (buffered JSON router)");
    packetAnim = { target: -1, colorVar: "--fault", progress: 0 };
    renderSwitchboardState();
    return;
  }

  if (totalCost >= MAX_COST) {
    addLog("err", `429 Budget cap exceeded ($${totalCost.toFixed(2)} >= $${MAX_COST.toFixed(2)})`);
    packetAnim = { target: -1, colorVar: "--fault", progress: 0 };
    renderSwitchboardState();
    return;
  }

  const warnMsg = hasInj ? " · x-routefall-warnings:1 [REDACTED_INJECTION]" : "";
  const cacheKey = `temp0:${hasInj}`;
  if (temp0 && cacheKeys.has(cacheKey)) {
    addLog("hit", `200 OK · x-routefall-cache: hit (0ms upstream, $0.00)${warnMsg}`);
    packetAnim = { target: -2, colorVar: "--mint", progress: 0 };
    renderSwitchboardState();
    return;
  }

  let chosenIdx = -1;
  for (let i = 0; i < providers.length; i++) {
    const p = providers[i];
    if (p.open) continue;
    if (p.forceOutage) {
      p.failures += 1;
      if (p.failures >= 2) {
        p.open = true;
        addLog("warn", `${p.name} failed (${p.failures}/2) → circuit OPEN for 30s`);
      } else {
        addLog("warn", `${p.name} failed (1/2) → failing over`);
      }
      continue;
    }
    p.failures = 0;
    chosenIdx = i;
    break;
  }

  if (chosenIdx === -1) {
    addLog("err", "502 All upstream providers failed or circuits OPEN");
    packetAnim = { target: -1, colorVar: "--fault", progress: 0 };
    renderSwitchboardState();
    return;
  }

  const chosen = providers[chosenIdx];
  totalCost += chosen.costPerReq;
  if (temp0) cacheKeys.add(cacheKey);
  const shNote = shadow ? " + shadow.jsonl" : "";
  addLog("ok", `200 OK · x-routefall-provider: ${chosen.name} (${chosen.latency}ms)${warnMsg}${shNote}`);
  packetAnim = { target: chosenIdx, colorVar: "--accent", progress: 0, shadow };
  renderSwitchboardState();
}

function initTopologyCanvas() {
  const canvas = document.getElementById("topologyCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0, t = 0, raf = 0, visible = true;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    w = Math.max(280, rect.width);
    h = 250;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function drawNode(x, y, rw, rh, label, sub, strokeCol) {
    ctx.fillStyle = cssVar("--surface-2", "#13283d");
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(x - rw / 2, y - rh / 2, rw, rh, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = cssVar("--text", "#e9f3fc");
    ctx.font = '700 10px "IBM Plex Mono", monospace';
    ctx.textAlign = "center";
    ctx.fillText(label, x, y - 2);
    ctx.fillStyle = cssVar("--muted", "#93afc9");
    ctx.font = '400 9px "IBM Plex Mono", monospace';
    ctx.fillText(sub, x, y + 12);
    ctx.textAlign = "start";
  }

  function draw() {
    const accent = cssVar("--accent", "#38bdf8");
    const mint = cssVar("--mint", "#2dd4bf");
    const breaker = cssVar("--breaker", "#fb923c");
    const fault = cssVar("--fault", "#f87171");
    const border = cssVar("--border-strong", "#325980");

    ctx.clearRect(0, 0, w, h);

    const xClient = w * 0.12;
    const xRouter = w * 0.42;
    const xUp = w * 0.78;
    const yMid = h * 0.5;
    const upYs = [48, 125, 202];

    // Connections Client -> Router
    ctx.strokeStyle = border;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(xClient + 44, yMid);
    ctx.lineTo(xRouter - 56, yMid);
    ctx.stroke();

    // Connections Router -> Upstreams
    providers.forEach((p, i) => {
      const col = p.open ? fault : (p.forceOutage ? breaker : mint);
      ctx.strokeStyle = col;
      ctx.globalAlpha = p.open ? 0.35 : 0.75;
      ctx.setLineDash(p.open ? [5, 5] : []);
      ctx.beginPath();
      ctx.moveTo(xRouter + 56, yMid);
      ctx.bezierCurveTo(xRouter + 95, yMid, xUp - 95, upYs[i], xUp - 60, upYs[i]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    });

    drawNode(xClient, yMid, 86, 46, "CLIENT", "POST /v1", accent);
    drawNode(xRouter, yMid, 112, 56, "routefall", `$${totalCost.toFixed(2)}/$${MAX_COST.toFixed(2)}`, totalCost >= MAX_COST ? fault : accent);

    providers.forEach((p, i) => {
      const col = p.open ? fault : (p.forceOutage ? breaker : mint);
      const sub = p.open ? "CIRCUIT OPEN" : (p.forceOutage ? "FAULT ARMED" : "CLOSED · OK");
      drawNode(xUp, upYs[i], 120, 44, p.name, sub, col);
    });

    // Moving request pulse
    if (packetAnim) {
      const prog = mqReduced.matches ? 0.85 : packetAnim.progress;
      const pColor = cssVar(packetAnim.colorVar, accent);
      let px = xClient, py = yMid;
      if (prog < 0.45) {
        const k = prog / 0.45;
        px = xClient + (xRouter - xClient) * k;
        py = yMid;
      } else if (packetAnim.target >= 0) {
        const k = (prog - 0.45) / 0.55;
        px = xRouter + (xUp - xRouter) * k;
        py = yMid + (upYs[packetAnim.target] - yMid) * k;
      } else {
        px = xRouter;
        py = yMid - 28;
      }
      ctx.fillStyle = pColor;
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function loop() {
    raf = 0;
    if (!visible || document.hidden || mqReduced.matches) return;
    t++;
    if (packetAnim) {
      packetAnim.progress += 0.032;
      if (packetAnim.progress >= 1) packetAnim.progress = 0;
    }
    draw();
    raf = requestAnimationFrame(loop);
  }
  const start = () => { if (!raf) raf = requestAnimationFrame(loop); };

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }).observe(canvas);
  document.addEventListener("visibilitychange", start);
  mqReduced.addEventListener("change", () => { draw(); start(); });
  mqDark.addEventListener("change", () => { if (document.documentElement.dataset.themeMode === "system") applyTheme("system"); draw(); });
  resize();
  start();
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-theme-choice]").forEach((btn) => {
    btn.addEventListener("click", () => applyTheme(btn.dataset.themeChoice));
  });
  document.querySelectorAll("[data-lang-choice]").forEach((btn) => {
    btn.addEventListener("click", () => applyLang(btn.dataset.langChoice));
  });
  document.getElementById("btnSend").addEventListener("click", () => dispatchRequest(false));
  document.getElementById("btnStream").addEventListener("click", () => dispatchRequest(true));
  document.getElementById("btnCooldown").addEventListener("click", () => {
    providers.forEach((p) => { p.open = false; p.failures = 0; });
    addLog("ok", "Cooldown elapsed (+30s) · open circuits reset to CLOSED");
    renderSwitchboardState();
  });
  document.getElementById("btnReset").addEventListener("click", () => {
    providers.forEach((p) => { p.open = false; p.failures = 0; p.forceOutage = false; });
    totalCost = 0;
    cacheKeys.clear();
    logs = [];
    dispatchRequest(false);
  });

  applyTheme(document.documentElement.dataset.themeMode || "system");
  applyLang(getLang());
  initTopologyCanvas();
  dispatchRequest(false);
});
