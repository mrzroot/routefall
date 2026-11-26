export class CircuitBreaker {
  constructor(failureThreshold = 2, cooldownMs = 30000) {
    this.failureThreshold = failureThreshold;
    this.cooldownMs = cooldownMs;
    this.state = new Map();
  }

  isOpen(name, now = Date.now()) {
    const rec = this.state.get(name);
    if (!rec || !rec.openUntil) return false;
    if (now >= rec.openUntil) {
      this.state.set(name, { failures: 0, openUntil: 0 });
      return false;
    }
    return true;
  }

  recordSuccess(name) {
    this.state.set(name, { failures: 0, openUntil: 0 });
  }

  recordFailure(name, now = Date.now()) {
    const rec = this.state.get(name) || { failures: 0, openUntil: 0 };
    const failures = rec.failures + 1;
    const openUntil = failures >= this.failureThreshold ? now + this.cooldownMs : 0;
    this.state.set(name, { failures, openUntil });
    return openUntil > 0;
  }

  snapshot() {
    const out = {};
    for (const [k, v] of this.state.entries()) out[k] = { ...v, open: this.isOpen(k) };
    return out;
  }
}
