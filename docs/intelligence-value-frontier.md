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

### PV implementation contract — granular refinement (2026-12-25)

All examples below are synthetic mathematical oracles, not provider facts. IDs refine PV-01–07; live status remains issue #5. Implement the smallest useful offline consumer first. No mandatory new solver, UI, service, paid experiment or automatic routing.

**PV-01a — input contract.** Explicit as-of and source revision, currency, decision horizon, budget (cash versus consumption), task classes and demand, hard eligibility predicates, objective directions, preference mode and parameter domain. Distinguish unknown, zero, not applicable and incompatible units. Do not supply hidden preference weights. For each task class distinguish required completion, optional work and maximum useful demand. A preference-free request returns conditional nondominated options, not a winner.

**PV-01b — value-function contract.** Separate outcome vector g(x), feasible set F(theta), and utility V(g(x);theta). Pareto pruning is sound only for monotone preferences over all decision-relevant outcomes, within the same feasible scope; otherwise retain candidates until the relevant objective is represented. Preserve ties. Support existing lexicographic mode and explicit epsilon constraints before optional scalar utility. Nonlinear utility may express thresholds, complementarity and diminishing returns. Never sum ordinal privacy categories or incompatible benchmark scores.

**PV-01c — decision boundaries.** For finite candidates with affine utility a+b*t on an explicit interval, compute feasible pairwise intersections and interval endpoints, evaluate open intervals and boundary ties, discard crossings that do not change the maximizing set. Fixture: A cost 5, value 8; B cost 10, value 14; C cost 12, value 12. With V=value-lambda*cost, lambda>=0, B wins below 1.2, A above 1.2, both tie at 1.2; C dominated by B. If budget <10 but >=5, A wins independently of lambda. Include no-purchase (0,0) when demand optional: A ties no-purchase at lambda=1.6, no-purchase wins above. If demand mandatory, no-purchase infeasible, not zero-quality success. For arbitrary nonlinear utilities report sampled regions as sampled, never exact boundaries without proof.

**PV-02a — portfolio representation.** Decision variables: binary or bounded integer plan purchases (only documented multiplicity), nonnegative usage by exact route/task/window, compatible prepaid balances, overflow and existing entitlements. Charge each fixed fee once per purchased seat/period; shared quotas constrain aggregate debits, not each model independently. Enforce explicit route-plan compatibility, regional and usage rights, horizon, budget and every applicable window. Unknown stacking is not permission. Do not treat a subscription fee as the marginal cost of every token.

**PV-02b — small exact oracle.** Synthetic plans A costs 6 and supplies 10 units of class X only; B costs 4 and supplies 8 units of class Y only; demand X=10,Y=8, each unit value 1, optional demand. At budget 9 best is A (10); at 10 A+B (18); at 3 no purchase. If B fails required privacy for Y, portfolio cannot serve Y via B. If A/B share one mutually exclusive account entitlement, A+B infeasible. Verify all feasible subsets against exhaustive enumeration; include zero budget, exact budget, one cent below, no eligible route, and duplicate seat forbidden. Only prune portfolio candidates when substitution preserves compatibility and every resource constraint; standalone dominance need not imply portfolio dominance.

**PV-03a — empirical value.** For each task class retain exact model/revision, harness, effort, acceptance oracle, attempt count, accepted count, cost and elapsed time, with failures included. Cost per accepted task = total cost / accepted count; zero accepted means no finite observed ratio (distinguish zero attempts). Fixture A: 10 attempts, 8 accepted, total $4 => $0.50/accepted; B: 10 attempts, 5 accepted, total $3 => $0.60/accepted. Incremental observed cost per additional acceptance = $1/3 for this matched batch, not a causal guarantee. Do not infer retry independence or extrapolate benchmark score to success probability without evidence. No paid inference authorized by this design.

**PV-04a — allocation.** Allocate each task class only to eligible routes; account for task-specific token mix and expected/observed success separately. Report requested, served, accepted-estimate (if justified), unmet demand, per-route cost, capacity slack and binding constraints. Fixture: X and Y each demand 5; route R serves either with shared capacity 5, S serves only X with capacity 5; optimal full coverage assigns X to S and Y to R. Greedy X-to-R fails. If Y requires privacy not satisfied by R, report unmet Y, not silent fallback. No actual dispatch.

**PV-05a — uncertainty.** Keep explicit joint scenarios or justified intervals; do not assume independence. Robust feasibility requires all specified scenarios; robust dominance requires no worse outcomes in every scenario and strict improvement under the stated dominance convention. Distinguish possible winner, robust winner and unresolved. Fixture utilities A=(8,2), B=(5,5) across two scenarios: neither robustly dominates; maximin selects B; minimax regret ties (A worst regret 3, B worst regret 3). Expected utility undefined absent probabilities. Never convert unknown policy into numerical privacy probability.

**PV-06a — decision-relevant evidence.** For each unresolved fact identify candidate, exact predicate, plausible outcomes, changed decision/eligibility, acquisition method and cost. Without justified probabilities use scenario sensitivity or bounded regret reduction, not invented expected information value. Fixture: A known utility 10, B unknown in [1,9], C unknown in [8,12]; under fixed feasible scope A beats B throughout, C may change winner. Investigate C before B, other costs equal. Preserve B's gap for other preference scopes. Privacy hard constraints fail closed until scoped evidence resolves them.

**PV-07a — switching.** Separate irreversible sunk payment, usable existing credit, refundable value, avoidable renewal, incremental cash, migration and commitment. Fixture: existing eligible prepaid credit covers demand worth $8 at no incremental cash; new equivalent plan costs $5. Existing credit wins incremental-cash objective unless expiry, opportunity cost or other constraints change it. A sunk historical fee is not charged again. Test renewal boundary, expired credit, refundable credit and cancellation restrictions.

**PV-08 — consumer acceptance (integration of PV-01–07, not separate architecture).** Use existing decide/quota/measurements/due consumers where applicable. Output explicit scope, preferences, source revision, eligible nondominated portfolios, excluded reasons, undetermined contenders, selected set (or abstention), binding constraints, exact cost/capacity and utility basis, alternative preference regions and nearest demonstrated switch. Include separate ZDR/TEE/modified columns, no Christmas offers. Demonstrate one real documentary comparison with current scoped evidence and one synthetic portfolio/decision-boundary fixture through actual native consumer. Do not claim real optimal portfolio if missing evidence could change it. Test permutation invariance, dominated-candidate insertion invariance (only within same substitution-compatible scope), ties, unit rescaling with corresponding utility conversion, and hard constraint tightening never enlarges feasible set. Run relevant native tests and verify adopted main. Prefer bounded exact enumeration for small cases; only adopt more complex optimization if measured need. Record solver scope and any approximation gap.

Execution order: PV-01a/b/c after C/D arithmetic and eligibility support; PV-02a/b after quota normalization; PV-03a in parallel with documentary evidence work; PV-04a after portfolio representation (use synthetic outcomes until matched evidence exists); PV-05a/06a on supported comparisons; PV-07a with portfolio accounting; PV-08 integrates each usable increment. Existing issue #5 original acceptance remains binding. No additional approval to spend, operate accounts or execute inference.
