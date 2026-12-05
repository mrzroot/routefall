<p align="center"><a href="https://mrzroot.github.io/showcase/routefall/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/mrz-banner-dark.svg"><img src=".github/assets/mrz-banner-light.svg" alt="routefall (روت‌فال): Resilient LLM failover router" width="100%"></picture></a></p>

<p align="center">
  <a href="https://github.com/mrzroot/routefall/releases"><img alt="آخرین نسخه" src="https://img.shields.io/github/v/release/mrzroot/routefall?style=flat-square"></a>
  <a href="LICENSE"><img alt="مجوز MIT" src="https://img.shields.io/github/license/mrzroot/routefall?style=flat-square"></a>
  <img alt="Node 18+ ESM" src="https://img.shields.io/badge/node-18%2B%20ESM-0284c7?style=flat-square">
  <img alt="بدون وابستگی" src="https://img.shields.io/badge/dependencies-none-brightgreen?style=flat-square">
  <a href="https://github.com/mrzroot/routefall/commits"><img alt="آخرین کمیت" src="https://img.shields.io/github/last-commit/mrzroot/routefall?style=flat-square"></a>
</p>

<p align="center"><a href="https://mrzroot.github.io/routefall/?lang=fa">سایت معرفی</a> · <a href="README.md">English README</a> · <a href="CHANGELOG.md">تغییرات</a> · <a href="LICENSE">مجوز</a></p>

# routefall (روت‌فال)

> **روتر محلی LLM مقاوم در برابر تحریم و قطعی (سازگار با OpenAI) همراه با Circuit Breaker، کش TTL، سقف هزینه و Shadow Eval**

[English](README.md) · [شبیه‌ساز تعاملی و مستندات](https://mrzroot.github.io/routefall/?lang=fa)

```bash
routefall check --config routefall.json
routefall start --config routefall.json --port 8788 --max-cost-usd 2.0 --scrub-injections
routefall stats shadow.jsonl --json
```

## مجوز

[MIT](LICENSE)
