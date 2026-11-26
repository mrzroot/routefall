# Changelog

## [1.0.0] - 2026-11-26

### Added
- OpenAI-compatible `/v1/chat/completions` failover router with per-provider circuit breakers, TTL response cache (`temperature=0`), hard USD budget cap (`429`), and prompt-injection scrubbing.
- Async non-blocking Shadow Eval mirroring with `routefall stats` summary.
- Interactive bilingual (EN / فارسی) browser failover & shadow-eval simulator on GitHub Pages.
