# Methodology and design

## Purpose
Maintain a single source of truth with generated human and machine views. Identify providers, exact model routes, plans, offers, and evidence. Separate public market discovery from operational qualification. Initial scope is research data and local CLI, not procurement or orchestration.

## Evidence and time
Unverified leads retain earlier research hypotheses; official pages reread on the snapshot date provide documentary provider declarations only. No independent audit or runtime validation is implied. Each documentary record references a local source ID and source locator. Dates are ISO calendar days; review_after and effective_until are exclusive. Review boundaries are conservative initial policies, not a statement of provider expiry. Unspecified offer expiry is not proof of active availability. Git preserves historical states; update claim IDs carefully and record material supersessions in commit descriptions or research notes. Never change observed_at on failed retrieval. Future extension: claim-level effective_from and supersession IDs when actual change evidence demands them.

## Privacy
Retention and training are independent. declared_zero means a provider documents zero retention for stated scope; it is not independently verified and can coexist with volatile caches. Cache, automated use and attestation are separate predicates. Unknown training, caching or automation is not acceptable when required. Scope excludes optional external tools unless separately checked. No cross-route inheritance. Only use an approved exact endpoint after checking upstream, fallback, account policy, cache, terms, client attestation and real consumer. A plan's price cannot establish eligibility for a specific route. Combined budget and privacy queries require explicit plan-route mapping; unresolved mappings fail closed. Contributor routes permit training or have unresolved rights; do not use private material.

## Economics
Preserve original currency, period, billing mechanism, model-specific weighted allowances, temporal windows, concurrency, credits and terms. Dollar-equivalent vendor allowances are not cash or comparable token counts. No implicit FX conversion. Pricing leads are not inputs to budget queries. PAYG rates may be represented on exact linked plans with typed rate metrics; compute uncached workload cost without implicit FX or quota extrapolation. Do not rank universally; compare matched tasks and Pareto tradeoffs. See evaluation protocol.

## Maintenance
Use official pricing/privacy/terms/model lists; directories only for discovery. Check pricing and model availability weekly, promotions every 1–3 days, privacy on changes and at least monthly (initial record reviews are stricter). Preserve negative and contradictory evidence. Change only relevant canonical files then regenerate. Validate semantic invariants; check deterministic output. Avoid data bloat; split large provider files only when material. No web UI, vector database, hosted workflow, live external calls or automatic approval is required. External source checks remain manual in v1; no scheduled refresh active.

## Acceptance
A fresh consumer can locate relevant providers, differentiate claims from leads, filter declared privacy and budgets without false currency conversion, find evidence, and regenerate consistent views. Stronger operational acceptance needs verified route-plan mapping, usage rights, current terms, endpoint tests and actual task outcomes. Schema describes structural minimum; CLI enforces semantic invariants. Initial schema does not model every future entity separately.

## Decision and contribution interfaces
See [decision guide](decision.md) for generic typed criteria and conditional Pareto selection. See [contribution guide](../CONTRIBUTING.md) for low-friction updates. No blanket approval, unsupported eligibility or universal ranking.

Metric definitions and units are in registry/metrics.json; provider-specific usage credits carry separate bases. `effective_from` is inclusive, `review_after` and `effective_until` exclusive. Scope classification is documentary or unresolved; non-inference catalogue entries are not silently deleted.

## Manual-first refresh
Use `due` to obtain bounded batches from canonical sources; inspect official pages via authorized browser/web or connector. A failed retrieval never changes observation dates. `compareObservation` classifies actual digest receipts but does not fetch or approve content. Semantic source review remains required. `changes` compares an explicitly pinned prior aggregate against current canonical records. No active scheduled refresh or crawler.

The compact `dist/index.json` is a generated discovery aid; a model listed there does not imply a qualified route, current price or permission. Retrieve its canonical record for scoped evidence.
