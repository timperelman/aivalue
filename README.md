# AIValue — LLM inference market registry

An evidence-backed, versioned reference for humans, LLMs and software comparing inference providers, subscriptions, privacy and offers.

**Snapshot 2026-12-15.** 73 named services/programs/harnesses, 11 with primary-source observations. Discovery leads are not verified facts. No inference route is operationally qualified by this dataset.

## Start here

- [Provider catalogue](docs/comparisons/providers.md) — every discovered service, with evidence status.
- [Subscription prices](docs/comparisons/subscriptions.md) — documented monthly and reserved plans, currencies preserved.
- [Route-level privacy](docs/comparisons/privacy.md) — distinguish retention, training, cache and contributor routes.
- [Promotions](docs/comparisons/promotions.md) — dated offers and unknown-expiry offers; [additional leads](registry/promotion-leads.json).
- [Discovery directories](registry/discovery-sources.json) — leads for subsequent sweeps.
- [Methodology and design](docs/methodology.md), [initial research](docs/research/2026-12-15.md), [evaluation protocol](evaluations/protocols/accepted-task-cost.md).
- [Agent instructions](AGENTS.md) and [LLM entrypoint](llms.txt).
- Machine-readable: [JSON](dist/registry.json), [JSONL](dist/providers.jsonl), [offers CSV](dist/offers.csv), [dated offers JSON](dist/active-promotions.json).

## Local use (Node.js 18+, no packages)

```sh
node scripts/registry.mjs validate
node scripts/registry.mjs test
node scripts/registry.mjs query --as-of 2026-12-15 --zdr --no-training
node scripts/registry.mjs query --as-of 2026-12-15 --budget-usd 10
node scripts/registry.mjs generate
node scripts/registry.mjs check
```

Query results are documentary candidates only, never a routing authorization. Combined budget and privacy queries fail closed until a plan-to-route compatibility mapping is documented. Run separate exploratory filters if needed. No account, secrets, paid inference or hosted CI is needed.

Canonical files: registry/providers/*.json. Generated files: docs/comparisons/ and dist/. Update records, not derived tables. The snapshot date is explicit in registry/meta.json. See methodology for freshness and limitations. No license grant has yet been selected by the owner.
