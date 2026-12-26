# Intelligence-value purchasing frontier — 2026-12-25

Regular tariffs only; exclude holiday promotions, trial credits and temporary multipliers. This is a bounded decision shortlist, not a certified exhaustive market frontier. Canonical provider records remain authoritative. Review before 2027-01-01.

## Eligibility and dominance

Compare exact model/checkpoint, route, plan and privacy configuration. Require applicable ZDR or verified confidential execution for sensitive work; provider-claimed TEE is not independent verification. Unknown is not a pass. Separate conventional and modified checkpoints; do not transfer original benchmark scores to modified weights. Compare cost, task success, sustained volume, concurrency, usage rights, lockouts and assurance. A dominates B only when no worse on every required comparable dimension and strictly better on at least one. Unknown dimensions leave dominance unresolved. No measured intelligence ranking or autonomous-use qualification is asserted.

## Regular subscription candidates

| Plan | USD/month | DeepSeek nominal allowance | Concurrent streams | Privacy |
|---|---:|---|---:|---|
| OpenKodo Lite | 4.99 | USD60 | 5 | model-specific ZDR |
| OpenKodo Go | 9.90 | USD120 | 15 | model-specific ZDR |
| OpenKodo Pro | 19.90 | USD250 | 30 | model-specific ZDR |
| OpenCode Go | 10 | model-specific shared limits | unresolved | model-specific ZDR |
| Malibu Unlimited | 29 | 8M weighted units/rolling day, then paced | 2 | standard route, ZDR unresolved |

Sources observed 2026-12-25: https://openkodo.ai/pricing (monthly limit per model; pricing questions), https://opencode.ai/docs/console/go/ (plans, privacy, limits), https://malibu.tech/unlimited/ (What $29 buys; Privacy). OpenKodo nominal allowances are not wallet balances; shared 15%/5h and 30%/7d limits. Malibu weights .25 uncached input, .005 cached input, 1 output/reasoning; 240M weighted full-speed units over 30 days; additional queued 200k–400k units/hour, retryable 429, no monthly hard cap. Annual regular prices Malibu USD290, OpenCode Go USD108. OpenCode DeepSeek Global region opt-in; retention agreement expiry must be checked. Malibu Pro USD99 adds nominal USD300/month Kimi K3.1 Pro, USD50/day; incremental dominance unresolved.

## Modified intelligent inference candidates

Historical tariff evidence from registry/providers/{silk-compute,chutes,malibu}.json; refresh before purchase. USD/M tokens.

| Route | Input | Cached | Output | Privacy |
|---|---:|---:|---:|---|
| Silk Kimi K3.1 Pro uncensored | 2.8 | .28 | 8 | gateway declaration, upstream unresolved |
| Chutes GLM-5.3 Flash uncensored TEE | .165 | unknown | .55 | provider-claimed TEE |
| Chutes DeepSeek Flash 1214 uncensored TEE | .55 | unknown | 1.4 | provider-claimed TEE |
| Malibu DeepSeek Flash uncensored TEE | .45 | .06 | 1.79 | declared ZDR and TEE |

Chutes/Malibu DeepSeek comparison conditional on identical checkpoint: input/output trade-off; unknown Chutes cache prevents complete dominance. At zero cache, Malibu cheaper when output/input < .10/.39; Chutes cheaper above that threshold. Silk flagship retained as discovery candidate, not strict privacy-qualified winner. Standard Malibu uncensored and Silk DeepSeek price comparison requires refreshed exact checkpoint tariffs and privacy scope. Do not certify a provider-wide winner.

## Decision

OpenCode for diverse strong models with applicable ZDR; OpenKodo for low-budget parallel DeepSeek; Malibu Unlimited for sustained nonsensitive DeepSeek; confidential Chutes/Malibu for modified inference after verification; Silk for modified flagship discovery. Keep Kimi K3.1 Pro, DeepSeek V4.1 Flash 1214, DeepSeek V4 Pro, GLM-5.4 and Kimi K3.2 Flash as intelligence evaluation targets. Other providers are not proven dominated; absence from shortlist is not a dominance certificate. No holiday offer included. No purchase or runtime test performed.

Remaining: native generated exports and validation, full catalogue comparable intelligence evidence, exact privacy and usage rights, current tariffs for modified routes. 

## Owner-endorsed preference-sensitive decision direction (2026-12-25)

Provenance: owner asked whether choices should be driven by changes in the value function, then explicitly requested preservation of the proposed formulation. This records a design direction, not implementation acceptance or permission to purchase, dispatch inference, expand infrastructure, or activate agents. Reuse the existing decision engine and execution-plan AV-08/09/10/14/15/16/18/20; reconcile live issue #5 before implementing. No second live queue.

### Decision contract

Let x be a feasible purchasing configuration (including no purchase, single plans, PAYG and compatible portfolios), theta the explicit user preferences, workload and constraints, and F(theta) the feasible set. Select argmax over x in F(theta) of V(x;theta). First enforce hard eligibility (including separate ZDR, TEE, training, rights and budget predicates), then eliminate demonstrably dominated configurations, then optimize preferences. Unknown is not a pass or proof of dominance. Report eligible, excluded, undetermined, nondominated and coverage separately. Never silently substitute a provider ranking for a purchasing decision.

Candidate dimensions: task-specific intelligence/accepted-task probability; useful capacity; privacy/assurance; autonomy (rights, concurrency, temporal quotas); legitimate-task refusal behavior; total expenditure. Latency and diversity enter through actual incremental value rather than double counting. Keep modified and conventional checkpoints distinct. No universal intelligence scalar, invented weights, or automatic equivalence between nominal credits and tokens. Explicitly distinguish cash outlay, consumed credit, commitment and marginal cost. Exclude Christmas promotions from regular-price comparisons.

### Preserved implementation increments and observable acceptance

| ID | Increment / dependency | Observable acceptance |
|---|---|---|
| PV-01 | Preference sensitivity; AV-10, AV-08 | Explicit parameter ranges and breakpoints; changing only budget, workload or privacy recomputes eligibility; ties retained; show which constraint or utility change causes each switch. |
| PV-02 | Portfolio economics; AV-08, PV-01 | Enumerate bounded compatible portfolios including no purchase and singletons; enforce shared budget, route eligibility, quotas and actual stacking rights; compare against brute-force small fixtures; no double counting credits. |
| PV-03 | Marginal intelligence value; AV-14/15/16 | Matched task evidence, accepted-task cost and incremental success versus incremental cost; abstain on missing comparable outcomes; preserve checkpoint and benchmark provenance. |
| PV-04 | Workload allocation; PV-02/03 | Allocate task classes to eligible routes under shared capacity and privacy constraints; report unmet demand; compare with single-provider baseline; offline recommendation only. |
| PV-05 | Robust decisions; PV-01/02/03 | Explicit uncertainty ranges for cache, quality, availability, prices and policies; report robust dominance or unresolved comparisons, sensitivity and regret where defined; no invented probability distributions. |
| PV-06 | Value of information; AV-09, PV-05 | Prioritize missing facts by whether plausible outcomes change feasible choices or preferred purchase relative to acquisition cost; skip decision-irrelevant gaps without deleting evidence. |
| PV-07 | Switching economics; PV-02 | Include existing subscriptions, prepaid balances, renewal dates, cancellation/commitment and migration costs; distinguish sunk from avoidable costs; test zero switching cost and existing-credit cases. |

Consumer: existing CLI and human-readable decision guide, eventually a decision-region map showing optimal configurations, ties, unresolved regions and switch boundaries over explicitly chosen parameter ranges. Prefer small offline fixtures before broader interfaces. Preserve lexicographic preferences already supported; add epsilon-constraint and nonlinear utility only where needed. Linear weighted sums cannot recover all nondominated points in discrete/nonconvex feasible sets: fixture maximizing (0,3), (1,1), (3,0) must retain the middle point as nondominated even though no positive linear weights select it. Do not label a conditional shortlist exhaustive. Verify actual CLI outputs, native tests and generated views when implementing; no empirical or runtime claim from this specification.

Historical examples motivating the direction: OpenKodo low fixed fee/parallelism, OpenCode model diversity, Malibu sustained volume with unresolved standard-route ZDR, Silk modified-model discovery with upstream privacy unresolved, Chutes/Malibu confidential modified routes. These are hypotheses for comparison, not certified winners. Prior conversational illustrative costs were inconsistent; recompute from current exact route tariffs, cache assumptions and workload before reuse. No new provider evidence or tariff verification in this design increment.
