<p align="center"><a href="https://mrzroot.github.io/showcase/routefall/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/mrz-banner-dark.svg"><img src=".github/assets/mrz-banner-light.svg" alt="routefall (روت‌فال): Resilient LLM failover router" width="100%"></picture></a></p>

<p align="center">
  <a href="https://github.com/mrzroot/routefall/releases"><img alt="Latest release" src="https://img.shields.io/github/v/release/mrzroot/routefall?style=flat-square"></a>
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/github/license/mrzroot/routefall?style=flat-square"></a>
  <img alt="Node 18+ ESM" src="https://img.shields.io/badge/node-18%2B%20ESM-0284c7?style=flat-square">
  <img alt="No dependencies" src="https://img.shields.io/badge/dependencies-none-brightgreen?style=flat-square">
  <a href="https://github.com/mrzroot/routefall/commits"><img alt="Last commit" src="https://img.shields.io/github/last-commit/mrzroot/routefall?style=flat-square"></a>
</p>

<p align="center"><a href="https://mrzroot.github.io/routefall/">Website</a> · <a href="README.fa.md">فارسی</a> · <a href="CHANGELOG.md">Changelog</a> · <a href="LICENSE">License</a></p>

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
