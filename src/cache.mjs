import crypto from "node:crypto";

export class ResponseCache {
  constructor(ttlMs = 60000) {
    this.ttlMs = ttlMs;
    this.store = new Map();
  }

  makeKey(body) {
    return crypto
      .createHash("sha256")
      .update(JSON.stringify({ model: body?.model || "", messages: body?.messages || [], temperature: body?.temperature ?? 1 }))
      .digest("hex");
  }

  get(body, now = Date.now()) {
    if ((body?.temperature ?? 1) !== 0) return null;
    const key = this.makeKey(body);
    const hit = this.store.get(key);
    if (!hit) return null;
    if (now > hit.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return hit.value;
  }

  set(body, value, now = Date.now()) {
    if ((body?.temperature ?? 1) !== 0) return;
    this.store.set(this.makeKey(body), { value, expiresAt: now + this.ttlMs });
  }
}
