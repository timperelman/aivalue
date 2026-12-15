# AIValue granular execution plan

Canonical machine-readable plan: [execution-plan.json](execution-plan.json), based on [ce1b720](https://github.com/timperelman/aivalue/commit/ce1b720635bb14d70287fdeaefe017763a4e4f24). Current work coordination remains [issue #5](https://github.com/timperelman/aivalue/issues/5). This is a specification, not a claim of execution or a second live backlog.

## Original outcome

Enable humans and agents to discover, contribute and make the best defensible AI inference decision at a specified time and criteria, with current scoped evidence, provenance, reproducible economics, explicit uncertainty and low maintenance cost. A globally exhaustive real-time market ranking cannot be guaranteed from finite observations; report conditional frontiers and unresolved evidence rather than weakening that objective into a universal static score.

Baseline: 73 catalogue entries, 11 with documentary sources, 3 providers with linked candidates, 11 plans, 46 routes and 4 documentary offers. The 73 denominator includes harnesses and grants; do not mistake it for the eligible provider population. Native Node E2E and measured comparisons remain unestablished in the recorded baseline.

## Dependency-ordered work

| ID | Priority | Task | Depends on |
| --- | --- | --- | --- |
| AV-01 | P0 | Execute native CLI and repair blocking defects | — |
| AV-02 | P0 | Classify catalogue identities and decision universe | — |
| AV-03 | P0 | Define metric semantics and source/claim provenance | — |
| AV-04 | P0 | Qualify top subscription competitors | AV-02, AV-03 |
| AV-05 | P0 | Qualify metered and confidential alternatives | AV-02, AV-03 |
| AV-06 | P1 | Close remaining catalogue and discovery gaps | AV-02, AV-03 |
| AV-07 | P0 | Make temporal semantics correct at arbitrary decision dates | AV-03 |
| AV-08 | P0 | Normalize actual economic mechanisms | AV-03, AV-07 |
| AV-09 | P0 | Expose decision-critical gaps rather than all missing fields | AV-02, AV-03, AV-07 |
| AV-10 | P0 | Make value selection usable across explicit preferences | AV-08, AV-09 |
| AV-11 | P0 | Build bounded manual-first incremental refresh | AV-07, AV-09 |
| AV-12 | P1 | Publish semantic change feed and historical reproducibility | AV-07, AV-11 |
| AV-13 | P1 | Make promotional decisions useful | AV-03, AV-07, AV-08 |
| AV-14 | P1 | Introduce reproducible empirical receipt format | AV-03, AV-08 |
| AV-15 | P1 | Integrate measured metrics into decisions | AV-14, AV-10 |
| AV-16 | P1 | Run first genuinely comparable provider evaluation | AV-14, AV-15 |
| AV-17 | P1 | Make contributions flow through actionable gaps | AV-09, AV-11 |
| AV-18 | P1 | Provide compact agent and software interfaces | AV-10, AV-11, AV-17 |
| AV-19 | P1 | Versioned dataset publication | AV-01, AV-10, AV-12, AV-18 |
| AV-20 | P1 | Integrated decision and contribution acceptance | AV-01, AV-04, AV-05, AV-08, AV-09, AV-10, AV-11, AV-13, AV-17, AV-18 |
| AV-21 | P2 | Static human comparison UI | AV-18, AV-19, AV-20 |
| AV-22 | P2 | Optional read-only MCP adapter | AV-18, AV-20 |
| AV-23 | P2 | Optional scheduled refresh and community configuration | AV-11, AV-20 |
| AV-24 | P1 | Close first comprehensive market baseline and operate incrementally | AV-06, AV-12, AV-19, AV-20 |

For each task, the JSON supplies concrete work, output paths, acceptance and verification, execution mode, and conditional gates. Start with AV-01/02/03, then implement provider batches and decision/freshness repairs; integrate actual consumer early. The current issue #5 remains the data-coverage coordination thread. Use existing tests and interfaces, no new framework.

## Definition of done

- Actual human/agent/software consumer can select documented candidates for stated criteria/time, inspect source scope and gaps, and submit a correction without local tooling.
- Exact plan/route/metric and monetary semantics; no inferred privacy or silently comparable vendor credits. Real decision output can distinguish unknown, ineligible and eligible.
- Incremental refresh and change discovery are executable; no claim that a scheduled service is active without observation.
- Actual native CLI and integrated consumers verified at adopted HEAD; distinguish virtual tests and real native execution, declared data and measured receipts.
- Every baseline entry has explicit scoped disposition or unresolved evidence and revisit condition. Ongoing discovery is a lifecycle obligation, not a reason to delay shipping the usable system.
- Conditional website, MCP and scheduling are not release gates. No paid inference/CI or unauthorized settings edits.

## Engineering discipline

Choose highest marginal consumer acceptance progress among eligible tasks; P0 is first priority unless material evidence changes it. Parallelize disjoint provider batches after shared schema/metric contract; reconcile current HEAD and claims before writes. Implement and verify in same turn; no new inventory/plan unless needed for a missing decision.

Use exact original consumer. Reproduce defect if feasible, add minimal discriminating regression, implement, targeted verification. Data batches: validate, consume one affected real query, generate/check once per coherent integration. Expensive matrix only where necessary; one final native integrated suite. No hosted CI or spend without separate authorization. Never claim a test ran from a plan.

Each task ends at documented acceptance, STOP, or exact residual after qualified alternatives. A blocked external leaf does not block independent local work. Conditional tasks remain inactive unless gate evidenced; no mandatory new platform.

Ship incremental useful verified outputs; no universal highest-value or future availability claim. Preserve unknowns and rights. Record observed integrated SHA, real consumer, tests and residual.
