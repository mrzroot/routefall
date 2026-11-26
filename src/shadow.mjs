import fs from "node:fs";
import path from "node:path";

export function appendShadowRecord(logPath, record) {
  if (!logPath) return;
  fs.mkdirSync(path.dirname(path.resolve(logPath)), { recursive: true });
  fs.appendFileSync(logPath, JSON.stringify({ ts: new Date().toISOString(), ...record }) + "\n", "utf8");
}

export function summarizeShadowLog(logPath) {
  const lines = fs.readFileSync(logPath, "utf8").split(/\r?\n/).filter((l) => l.trim());
  const records = lines.map((l) => JSON.parse(l));
  const avgPrimaryMs = records.length ? Math.round(records.reduce((s, r) => s + (r.primaryLatencyMs || 0), 0) / records.length) : 0;
  const avgShadowMs = records.length ? Math.round(records.reduce((s, r) => s + (r.shadowLatencyMs || 0), 0) / records.length) : 0;
  const okShadow = records.filter((r) => r.shadowOk).length;
  return { entries: records.length, shadowSuccessRate: records.length ? Math.round((okShadow / records.length) * 1000) / 10 : 0, avgPrimaryMs, avgShadowMs };
}
