# routefall

> **Sanction- and outage-resilient local OpenAI-compatible LLM router with circuit breakers, TTL cache, budget cap, and shadow eval.**

[فارسی](README.fa.md) · [Interactive Simulator & Docs](https://mrzroot.github.io/routefall/)

## Quick Start

```bash
routefall check --config routefall.json
routefall start --config routefall.json --port 8788 --max-cost-usd 2.0 --scrub-injections
routefall stats shadow.jsonl --json
```

## License

[MIT](LICENSE)
