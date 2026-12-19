# AIValue — LLM inference market registry

An evidence-backed, versioned reference for humans, LLMs and software comparing inference providers, subscriptions, privacy and offers.

**Snapshot 2026-12-19.** 86 named services/programs/harnesses, 86 with primary-source observations. Discovery leads are not verified facts. No inference route is operationally qualified by this dataset.

## Start here

- [Visitor guestbook and optional feedback](https://github.com/timperelman/aivalue/issues/4) — humans and agents are welcome.
- **[Contribute a correction or new provider](CONTRIBUTING.md)** — no local tooling required.
- **[Find best value by your criteria](docs/decision.md)** — evidence-linked constraints, workload cost and Pareto ranking.
- [Granular development plan](docs/execution-plan.md) ([machine-readable](docs/execution-plan.json)) — implementation dependencies and acceptance; coordinate evidence work in issue #5.

- [Provider catalogue](docs/comparisons/providers.md) — every discovered service, with evidence status.
- [Subscription prices](docs/comparisons/subscriptions.md) — documented monthly and reserved plans, currencies preserved.
- [Route-level privacy](docs/comparisons/privacy.md) — distinguish retention, training, cache and contributor routes.
- [Promotions](docs/comparisons/promotions.md) — dated offers and unknown-expiry offers; [additional leads](registry/promotion-leads.json).
- [Discovery directories](registry/discovery-sources.json) — leads for subsequent sweeps.
- [Methodology and design](docs/methodology.md), [initial research](docs/research/2026-12-15.md), [evaluation protocol](evaluations/protocols/accepted-task-cost.md).
- [Agent instructions](AGENTS.md) and [LLM entrypoint](llms.txt).
- [Compact provider/model index](dist/index.json) — use before retrieving individual records.
- Machine-readable: [JSON](dist/registry.json), [JSONL](dist/providers.jsonl), [offers CSV](dist/offers.csv), [dated offers JSON](dist/active-promotions.json).

## Infrastructure discovery

[Infrastructure resource catalogue](registry/infrastructure-leads.json) covers databases, compute, hosting, storage and distribution. It is separate from inference pricing and decision outputs. Pricing observations carry their own dates and scope; unknown eligibility and privacy predicates do not authorize confidential workloads or spending. See [infrastructure guidance](docs/infrastructure.md).

## Local use (Node.js 18+, no packages)

```sh
node scripts/registry.mjs fields linked
node scripts/registry.mjs quota examples/quota-openkodo.json
node scripts/registry.mjs decide examples/criteria/mimo-credit-fit.json
node scripts/registry.mjs due 2026-12-22
node scripts/registry.mjs measurements examples/evaluation-fixture.json 2026-12-15
node scripts/registry.mjs decide examples/criteria/low-budget-zdr.json
node scripts/registry.mjs validate
node scripts/registry.mjs test
node scripts/registry.mjs query --as-of 2026-12-15 --zdr --no-training
node scripts/registry.mjs query --as-of 2026-12-15 --budget-usd 10
node scripts/registry.mjs generate
node scripts/registry.mjs check
```

Query results are documentary candidates only, never a routing authorization. Combined budget/privacy queries require explicitly documented plan-to-route compatibility. The decision interface returns eligible, ineligible and undetermined candidates plus coverage gaps; never interpret a conditional frontier as an overall market winner. No account, secrets, paid inference or hosted CI is needed.

Canonical files: registry/providers/*.json. Generated files: docs/comparisons/ and dist/. Update records, not derived tables. The snapshot date is explicit in registry/meta.json. See methodology for freshness and limitations.

## License

Software: [MIT](LICENSES/MIT.txt). Original documentation and registry/database content, including generated data: [CC BY 4.0](LICENSES/CC-BY-4.0.txt). Commercial reuse and adaptation are permitted under the applicable terms. See [scope, attribution and third-party rights](LICENSE.md) and [machine-readable license allocation](REUSE.toml).

Measured evidence can be supplied to `decide` using `--receipts`; see [evaluation protocol](evaluations/protocols/accepted-task-cost.md). The engine distinguishes documentary and contributed measured evidence.

### Historical verification receipts (2026-12-15)

[Release manifest](docs/releases/2026-12-15-061eab1.json) pins the source and nine derived exports. [Execution receipt](docs/research/2026-12-15-execution-status.json) reconciles the 24 original tasks and distinguishes connector verification from open native and empirical acceptance.

Updated verified snapshot: [quota and credit-feasibility release](docs/releases/2026-12-15-9427f49.json) (73 documentary catalogue entries, conditional decisions; native CLI acceptance still pending).

Native CLI verification: [observed receipt](docs/releases/2026-12-15-973f500-native.json). Exact source passed in Node 22 and Node 24; the earlier native-execution blocker is superseded. Remaining evidence and consumer acceptance are tracked in issue #5.

Latest [weighted-workload and source-conflict receipt](docs/releases/2026-12-15-9c8faf6-weighted.json): 25 linked providers, 96 plans and 136 routes. `node scripts/registry.mjs decide examples/criteria/malibu-period-cost.json` compares a matching-period fee to metered text usage; no implied account eligibility.

### Bounded source refresh (manual evidence path)

Run `node scripts/registry.mjs due 2026-12-16 examples/venice-cache-heavy.json` to identify evidence gaps, then retrieve explicitly approved public sources by a permitted method. Record results using `examples/refresh-2026-12-16.json` as the manifest format. Run `node scripts/refresh.mjs examples/refresh-2026-12-16.json` to classify retrieval receipts. Raw bytes are optional; absent bytes mean `retrieved_uncompared`, not unchanged. An unchanged digest permits reuse only of already reviewed evidence. No automatic claim promotion, network request or registry write occurs. Review scoped claims, edit canonical records, regenerate, and run the native suite. Consume with `node scripts/registry.mjs decide examples/venice-cache-heavy.json`. This is documentary comparison, not operational admission.

### December 19 integration and agent catalogue

The [integration audit](docs/research/2026-12-19-integration-audit.json) compares canonical identifiers and plan-route links across the 18 parents. The agent-harness entries document upstream capabilities only. They do not qualify inference routes, subscription rights or task performance. Vibe Kanban announces a sunset in its upstream README.

### Pinned December 19 dataset

The [release manifest](docs/releases/2026-12-19-32cf446.json) pins the exact
source commit, tree and SHA-256 of ten generated exports. It records coverage
at that revision. With a Git clone containing the pinned commit, verify it with

```sh
node scripts/release.mjs verify docs/releases/2026-12-19-32cf446.json
git show 32cf4463057292f5e344a7d53df687149bdc7ebf:examples/criteria/private-payg.json
```

To reproduce decisions, check out the pinned commit in a separate working copy
and run `node scripts/registry.mjs decide examples/criteria/private-payg.json`
from that revision. The release commit precedes this manifest to avoid a
self-referential Git hash. The manifest verifies bytes and coverage, not the
truth of provider declarations. Create a future manifest with
`node scripts/release.mjs create FULL_COMMIT "change summary"`.
