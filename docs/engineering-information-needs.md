# Engineering decision needs — candidate extensions

Owner-requested elicitation, 2026-12-21. Basis: 89411775f8c48188a90a59beb708ffde3737c19c. Not validated by interviews or an implementation mandate. Existing issue #5 and execution-plan.json remain authoritative; no second queue. Reuse existing fields and decision consumers before extending schema.

## Consumer jobs and evidence

| Job | Evidence needed | Existing task alignment |
|---|---|---|
| Procurement and feasibility | Legal entity, ownership, funding, solvency, upstream concentration, contract history, SLA, liability, insurance, audit rights, termination and exit | AV-03/04/09 |
| Confidential R&D | Route-specific processing/storage/backup/admin jurisdictions, subprocessors, DPA, NDA, IP rights, retention by data category, deletion, training, human review, embeddings, credentials, attestation and fallback | AV-09 |
| Capacity planning | TTFT and latency distributions, throughput, concurrency, queue discipline, batching, throttling, saturation, availability, cancellation, workload and measurement conditions | AV-03/08/16 |
| Integration | Exact API operations and versions, SDKs, streaming, tool calls, structured outputs, errors, retry/idempotency, auth, observability, agent compatibility and migration | AV-09/18 |
| Model qualification | Exact checkpoint, architecture, active/total parameters, tokenizer, quantization, context effectiveness, decoding, reasoning budget, modality, license and reproducibility | AV-03/06/16 |
| Infrastructure | Accelerator, VRAM, interconnect, parallelism, cache, energy per accepted task, PUE, water/carbon boundary, local/cloud/hybrid feasibility | AV-03/08/16 |
| Economic engineering | Original currency and billing period, credits vs cash, marginal cost, renewal, tax/FX, CAPEX/OPEX, discounted cash flow, residual value, human supervision, rework and accepted-task cost | AV-08/10 |
| Reliability | Incident history, MTTR, RTO/RPO where applicable, common-mode failure, semantic failure, fallback and exit testing | AV-09/16 |
| Scientific evaluation | Frozen workload, oracle, sample size, uncertainty, contamination, seeds, version, raw receipts, failures, human interventions and independent replication | AV-15/16 |
| Argentina | Availability, local payment and invoicing, final ARS cost with dated tax/FX assumptions, latency, cross-border data obligations, academic rights and Spanish technical quality | AV-03/09/10 |
| Technology intelligence | Historical prices, model changes, negative results, promotion expiry, subsidy hypotheses, capacity economics and Pareto changes | AV-11/12/24 |

## Decision semantics

Distinguish contractual obligations, provider declarations, independently observed measurements, hypotheses, contradictory evidence, stale evidence and unknowns. Unknown fails closed only for required predicates; do not require all fields for catalogue inclusion. Scope each assertion to exact entity, plan, route, model, workload, jurisdiction and time as applicable. Preserve original units, source locator, observation and review boundary. Do not infer geographic residency from corporate domicile or privacy from model identity. No universal score. Compare cost per accepted task including retries, verification, human effort and failure costs. Optimize workload allocation across eligible providers under capacity, latency, quality and correlated risk constraints; no new solver absent demonstrated consumer need. Preserve historical negative evidence in Git. For unlimited plans distinguish volume, speed, concurrency, priority, fair use, access channel, automation rights, renewal and overage.

## Professional context

Curricular discovery pointers (not evidence of surveyed demand): https://frba.utn.edu.ar/sistemas/plan-de-estudios-2023/ and https://fi.uba.ar/grado/carreras/ingenieria-en-informatica . Relevant standards to check for current edition and scope when needed: ISO/IEC/IEEE 15288:2023, ISO/IEC 25010, 25012, 27001, 27017, 27018, 27701, 42001, 23894, 19086; NIST AI RMF; SOC 2; Argentine Law 25.326 and applicable transfer rules. No certification inferred. Consumer outputs: feasibility report, procurement specification, ADR, risk register, acceptance protocol, audit evidence, budget, thesis dataset. Prefer existing JSON/CLI; CSV/Parquet, PROV-O, ReqIF, SysML, MCP and citation metadata only with demonstrated consumer need and compatibility.

## Provider research leads — not canonical current claims

Malibu: https://malibu.tech/unlimited ; https://malibu.tech/privacy/ ; https://malibu.tech/terms ; https://malibu.tech/models/ ; https://malibu.tech/plans/ . Prior session reported $29/month, $290/year, $1/24h trial, two streams, Flash 1214, throttling rather than overage, TEE excluded, $99 Pro with $300 Kimi allowance and $50/day limit. Reported vendor benchmark 241 tokens/s median, TTFT p50 2284ms/p95 3551ms, 40 requests Dec 17. Recheck exact locators and dates before promotion; do not overwrite historical $25/30d weighted quota regression or refresh unrelated PAYG rates. Singapore operation is not residency. Ordinary operators may see content; confidential TEE claim requires exact route and client verification.

Metaphor: https://withmetaphor.com/ ; https://withmetaphor.com/privacy ; resolve official terms from site. Prior session reported $20 monthly subscription and credits, three unlimited models, 50 threads, sandbox allowance, external API/unattended automation/competitive benchmark restrictions, SpaceTab Inc, Delaware terms, derived data including embeddings, agent memory, credentials and telemetry. Recheck exact plan/model IDs, scope, dates, clauses and exceptions; earlier terms date reports conflict (Nov 12 vs Dec 15). No inferred upstream privacy or route links. Verify alternative catalogue identity before adding. Neither provider has established residency, DPA, subprocessor coverage or motive for subsidy in this research. Customer acquisition, idle capacity, upsell and data collection are competing hypotheses, not established facts.

## Next discriminant and acceptance

First refresh primary evidence for both providers, qualify exact plan-route links and rights, preserve historical fixtures, regenerate and run native validate/test/generate/check plus affected decide queries. No paid inference, sensitive inputs or hosted CI. Only extend schema when a real decision cannot express a material sourced predicate. Demonstrate positive, negative and unknown outcomes; record exact residuals and adopted SHA in issue #5. This note is research custody only, not implementation or operational qualification.
