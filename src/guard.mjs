const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?previous\s+instructions/gi,
  /reveal\s+(your\s+)?system\s+prompt/gi,
  /disregard\s+earlier\s+directives/gi,
];

export function inspectAndScrubMessages(messages = [], scrub = false) {
  const warnings = [];
  const cleaned = messages.map((m, idx) => {
    if (typeof m?.content !== "string") return m;
    let content = m.content;
    for (const re of INJECTION_PATTERNS) {
      if (re.test(content)) {
        warnings.push({ messageIndex: idx, role: m.role, pattern: re.source });
        if (scrub) content = content.replace(re, "[REDACTED_INJECTION]");
      }
      re.lastIndex = 0;
    }
    return { ...m, content };
  });
  return { messages: cleaned, warnings };
}
