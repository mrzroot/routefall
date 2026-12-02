import crypto from "node:crypto";

export class ResponseCache {
  constructor(ttlMs = 60000) {
    this.ttlMs = ttlMs;
    this.store = new Map();
  }

  makeKey(body) {
    // Every field except `user` (an end-user ID for abuse tracking) can change the answer.
    const { user, ...rest } = body || {};
    return crypto
      .createHash("sha256")
      .update(JSON.stringify(rest))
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
