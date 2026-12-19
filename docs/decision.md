# Decide by your criteria

AIValue ranks **documented candidates**, not the market as a whole. No universal winner or implicit weighting. Agents should provide constraints, objectives and workload, inspect incomplete coverage, refresh decision-critical missing evidence, then rerun. Never turn an eligible documentary candidate into permission to send sensitive data or spend money.

## One command

```sh
node scripts/registry.mjs decide examples/criteria/low-budget-zdr.json
node scripts/registry.mjs decide examples/criteria/private-payg.json
node scripts/registry.mjs decide examples/criteria/multi-objective.json
node scripts/registry.mjs decide examples/criteria/minimax-allowance.json
```

Supply any JSON file or stdin (argument "-"). Default as_of is current UTC date; set YYYY-MM-DD explicitly for reproducibility. The registry uses the checked-out data and exclusive review/expiry boundaries; for historical comparisons check out the appropriate Git revision. It cannot predict future prices. Stale/future evidence is excluded and shown as a coverage gap. The published Markdown is a dated snapshot, not a live service.

Choose scope: plan (subscription fee etc.), route (model/privacy), linked (only explicit plan-to-route coverage), or offer (dated promotions/credits). Unknown expiry offers remain undetermined, even when advertised. No unproven joins. The low-budget example requires documented retention only; add no-training and other requirements as needed. Price is a fee, not proof of enough usage. PAYG workload estimate is uncached input/output tokens only, not full accepted-task cost. Account state, fees, taxes, usage rights, geographic restrictions, capacity and actual service quality need separate evidence.

## Discover available criteria

Run `node scripts/registry.mjs fields linked` (or plan, route, offer) to get the current typed keys, units, provider coverage and observation counts. An optional second argument is an explicit as-of date. This is generated from actual scoped evidence, not an exhaustive list of desirable properties. See [criteria schema](../schemas/criteria.schema.json).

## Criteria syntax

- require: array of {key, op, value, unit}; op is eq, neq, in, lt, lte, gt, gte. Ordered comparisons need numeric values. in uses an array. All constraints must hold.
- objectives: array of {key, direction: min|max, unit}; each objective is numeric. Pareto frontier includes nondominated eligible candidates; ties and tradeoffs remain. No objectives means filter only.
- provider_ids: optional explicit provider subset.
- workload: optional {input_tokens,output_tokens}, nonnegative integers for uncached text cost.

Built-in keys: provider.id, provider.category, plan.id, plan.mechanism, plan.price (currency/period, e.g. USD/month), route.model, route.retention, route.training, route.cache, route.automated_use, route.attestation (category), offer.id (category), offer.expiry_known (boolean). Arbitrary new typed metrics are supported as plan.metric.<name>, route.metric.<name> and link.metric.<name> (exact plan/model combination) and offer.metric.<name> without changing the engine. Use the same metric definition and units across candidates (e.g. concurrency/request, context_tokens/token, tool_calling/boolean, benchmark-specific acceptance fraction with identical workload and method). Do not conflate metrics from different benchmark versions. workload.uncached_text_cost is calculated for linked PAYG plans with explicit rates, in original currency.

## Output semantics

- eligible: all specified constraints and objective observations are present, fresh and unit-compatible; documentary only.
- ineligible: at least one documented constraint fails.
- undetermined: evidence is missing, stale, type- or unit-incompatible; never scored as zero or silently discarded.
- coverage: provider-level missing candidates, stale/future count, source URLs and discovery leads. A missing plan-route link is a gap, not a negative privacy judgment.
- frontier: nondominated IDs among eligible candidates only. Inspect metrics with per-field source/date, conditions, failures, unknowns and coverage. If gaps exist, conditional_frontier_incomplete is not an overall winner; even a complete conditional frontier is not an independent audit.
- Model-specific monthly allowances are vendor-list dollar allowances, not cash or token counts. Compare only for the same model and verify the vendor price basis, quota windows and effective throughput before treating them as equivalent capacity. Conflicting current claims on a link are withheld, not averaged. Coverage includes unmapped known plans/routes and stale candidates, even for partly mapped providers.
- No implicit FX, no annual-to-monthly conversion, no automatic quota extrapolation, no invented performance. Contribute comparable evidence rather than normalizing incompatible vendor-credit units.

For agents without Node, read [aggregate JSON](../dist/registry.json) or individual records; apply identical constraints and cite source. To resolve gaps, prioritize candidates whose missing facts could change the frontier; check official current pricing, terms, model IDs, routes, quota and account constraints. For a criterion not yet modeled, add a typed scoped metric or explicitly abstain. Arbitrary natural-language criteria are not automatically computable without operational definitions/evidence.

## Evidence gaps, scope and preference

Non-inference catalogue entries are retained but excluded from inference-plan/route coverage. Unknown identity remains a gap. `gaps` identifies unresolved candidate predicates and provider coverage, not irrelevant objectives of already failed hard constraints. Each claim includes source pinpoint. `preference: "lexicographic"` selects in explicitly provided objective order, preserving ties. `basis` on metrics and criteria distinguishes measurement/credit bases; incompatible bases cannot jointly rank. See [metric dictionary](../registry/metrics.json). Vendor allowance comparisons now abstain across unverified provider-specific price bases, correcting the earlier example's overstrong value conclusion.

## Incremental research and workload estimates
`node scripts/registry.mjs due YYYY-MM-DD [criteria.json]` lists due/discovery sources and priorities without network or state changes. `node scripts/registry.mjs changes previous-registry.json YYYY-MM-DD` emits stable-ID semantic changes versus the current checkout. Cached reads/writes may be provided as disjoint token volumes; missing rates for nonzero components abstain. Exact decimal result is included in provenance; no assumption of full workload cost. See evaluation receipt protocol for separate empirical metrics.

### Measured decision criteria

`node scripts/registry.mjs decide criteria.json --receipts receipts.json` consumes validated current real receipt groups in the exact linked plan/route/model scope. Use `measurement.cost_per_accepted`, `measurement.acceptance_fraction`, `measurement.effective_output_tokens_per_second`, or `measurement.human_ms` with their units and exact workload/config basis from the `measurements` command. Multiple unmatched cohorts abstain; fixtures are excluded. Receipts are contributed claims, not independently verified observations. Hard thresholds on a basis-specific metric require the corresponding explicit basis. No receipt means unknown, never zero. The `changes` command uses the prior snapshot date to detect expiry crossings.

## Joint subscription quota feasibility

Run `node scripts/registry.mjs quota examples/quota-openkodo.json`. The input specifies cumulative vendor-list debits (decimal strings), including earlier usage, for the independently measured current month/week/short windows (reset boundaries may cross). Each model debit divided by its full-plan model allowance consumes a common share. The exact rational sum is compared to each published cap. The monthly total is not sufficient: all windows must fit. Input basis and explicit account-rule version must match; unverified or stale allowances abstain, and known excess still fails when other usage is unknown. This is not account admission: confirm active rules, balances, actual reset windows, model price/debit semantics and usage rights. OpenKodo December cap fractions use the documented cap divided by the published maximum pool; OpenCode uses documented fractions. No provider-credit conversion or wallet overflow forecast. Legacy OpenKodo accounts require actual old rules, not inferred new rules.

## Offer eligibility and frontier relevance
Dated campaigns are not assumed usable. Provide explicit `offer_context` keyed by provider/offer ID, with boolean confirmations of each listed `eligibility_conditions`; unknown remains undetermined. Dates, account context and underlying terms must be checked. Candidate gaps with all objective values known and strictly dominated by an eligible comparable candidate are retained but marked `dominated_if_eligible`; they cannot change the current objective frontier just by resolving eligibility. Coverage gaps and unknown objectives remain conservative.

### Token-credit plans
`node scripts/registry.mjs decide examples/criteria/mimo-credit-fit.json` estimates regular-rate credits for one exact model over a whole-month workload, using plan capacity plus fresh model-specific credit factors. Half-credits use integer arithmetic; unknown nonzero components abstain. This is a documentary conditional estimate excluding existing consumption, other features, timing discounts and account admission. Specify the provider-specific basis on hard constraints. The metric dictionary is validated by the CLI; new scoped metrics require a definition, matching type/unit and basis when required.

The quota input contract is [schemas/quota.schema.json](../schemas/quota.schema.json). Route IDs must be unique within each window; this cross-item constraint is enforced by the executable. For full native verification in a local Git checkout, run `AIVALUE_SCRATCH_ROOT=/mnt/r timeout 180s bash scripts/verify-native.sh HEAD` on the owner’s mounted R: RAM disk, or explicitly select an approved scratch directory on another host. The verifier refuses unspecified scratch and /tmp (including resolved aliases). The verifier uses an isolated archive and does not alter the checkout, spend money or contact inference providers.

## Explicit workload periods and weighted budgets

Specify `workload.period` (`month`, `week`, `30d`) to request whole-period arithmetic. `workload.included_budget_fit` is true only if the explicit single-model workload fits documented included units, using exact decimal debit factors for each disjoint token class. It excludes prior consumption, other workloads, concurrency and account eligibility. Unknown nonzero classes abstain. MiMo uses calendar-month credits; NanoGPT uses weighted weekly input (including cache); Malibu uses output-equivalent units per 30 days. `workload.text_charge` compares metered token charge with a complete subscription fee only when the billing period matches and included budget fits. No extrapolation of weekly quota into a monthly capacity, no automatic overage, no deposit treated as fee. See examples/criteria/malibu-period-cost.json and nanogpt-weekly-fit.json. Source-specific overlapping rates are withheld rather than guessed; candidate conflict evidence is retained and due prioritizes its exact sources.

## Monetary precision and basis-specific frontiers

Amounts with exact decimal provenance are compared as exact decimal values, including hard numeric bounds, Pareto dominance and lexicographic selection. The JSON numeric display can round extreme values; use `origin.exact_decimal` for exact monetary reporting. Numeric criteria are interpreted using the canonical decimal representation of the parsed number; use only representable threshold numbers. If otherwise qualified candidates have incompatible objective basis tuples, the global frontier remains empty; `basis_frontiers` gives conditional rankings within each comparable tuple, with candidate IDs and optional lexicographic selections. `comparison_status` identifies this distinction. Never compare winners of different groups without additional evidence.

## Per-request input tiers

Tiered PAYG plans declare ordered inclusive `max_input_tokens` and component rates in `input_token_tiers`. Supply `workload.input_tokens_per_request` and `workload.requests` for homogeneous requests. Their product must equal the sum of uncached input, cached reads and cache writes. The selected tier prices the entire request, including output. Without a request shape, beyond the last tier, or when a required component rate is missing, the estimate abstains. Mixed-length requests must be evaluated in separate homogeneous groups. Alibaba defines K as 1,000 and M as 1,000,000 in its pricing documentation.
