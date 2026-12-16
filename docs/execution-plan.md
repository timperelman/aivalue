# AIValue granular execution plan

Canonical machine-readable plan: [execution-plan.json](execution-plan.json), based on [ce1b720](https://github.com/timperelman/aivalue/commit/ce1b720635bb14d70287fdeaefe017763a4e4f24). Current work coordination remains [issue #5](https://github.com/timperelman/aivalue/issues/5). This is a specification, not a claim of execution or a second live backlog.

## Original outcome

Enable humans and agents to discover, contribute and make the best defensible AI inference decision at a specified time and criteria, with current scoped evidence, provenance, reproducible economics, explicit uncertainty and low maintenance cost. A globally exhaustive real-time market ranking cannot be guaranteed from finite observations; report conditional frontiers and unresolved evidence rather than weakening that objective into a universal static score.

Historical baseline (not current status): 73 catalogue entries, 11 with documentary sources, 3 providers with linked candidates, 11 plans, 46 routes and 4 documentary offers. The 73 denominator includes harnesses and grants; do not mistake it for the eligible provider population. Native Node E2E and measured comparisons remain unestablished in the recorded baseline.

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

For each task, the JSON supplies concrete work, output paths, acceptance and verification, execution mode, and conditional gates. AV-01/02/03 was the initial bootstrap. Resume from live issue #5 and latest receipts, not the historical baseline. Dependency edges constrain acceptance; independently ready subparts can proceed without waiting for all predecessor acceptance. Integrate actual consumers early. The current issue #5 remains the data-coverage coordination thread. Use existing tests and interfaces, no new framework.

## Definition of done

- Actual human/agent/software consumer can select documented candidates for stated criteria/time, inspect source scope and gaps, and submit a correction without local tooling.
- Exact plan/route/metric and monetary semantics; no inferred privacy or silently comparable vendor credits. Real decision output can distinguish unknown, ineligible and eligible.
- Incremental refresh and change discovery are executable; no claim that a scheduled service is active without observation.
- Actual native CLI and integrated consumers verified at adopted HEAD; distinguish virtual tests and real native execution, declared data and measured receipts.
- Every baseline entry has explicit scoped disposition or unresolved evidence and revisit condition. Ongoing discovery is a lifecycle obligation, not a reason to delay shipping the usable system.
- Conditional website, MCP and scheduling are not release gates. No paid inference/CI or unauthorized settings edits.

## Senior execution revision — 2026-12-16

The JSON is the detailed operative specification. This revision preserves all 24 task acceptance predicates, dependencies, gates, work and outputs; it changes the implementation/verification method, not the goal. No new task queue.

**Next:** real bounded source refresh plus a decision-relevant provider batch (AV-11 with AV-04/05/06), using the existing `due`, `compareObservation`, `changes` and `decide` interfaces. Fix a reproduced eligibility/arithmetic false positive first if it invalidates that comparison. Reuse the latest native receipt; do not reopen AV-01 simply because a new agent starts.

### SDD/TDD correction

- Reuse current Node modules and data contracts; add only source-backed behavior needed by a real consumer. Do not build infrastructure, ontology, generic policy DSL or optional adapters in anticipation.
- Stable historical arithmetic/eligibility fixtures and mutable live market observations serve different purposes. Existing quota tests couple exact historical prices/allowances and literal dates to mutable records. Freeze minimal pinned projections when affected; retain live queries for current invariants and evidence, not yesterday's answer.
- The lifecycle read-only test only checks an array return; the inclusive-start test checks before start. Replace weak oracles when touching those contracts. Some universal candidate checks can pass vacuously; require a positive witness where the behavior requires it, or a justified abstention.
- The native verifier parses example JSON (interface smoke); semantic correctness needs targeted reference cases and actual decisions. Repeated full-catalogue validation inside separate CLI paths is not automatically waste: no benchmark establishes material cost. Avoid reruns on identical functional inputs rather than preemptive runner refactoring.
- Data batch: source review → canonical edit → validate → grouped affected queries covering added links or precise residuals → generate/check → coherent integration run. Do not create a test per factual price or provider.
- Code batch: existing/reproduced discriminant → smallest implementation → affected positive/adverse/boundary tests → actual consumer → combined native acceptance when integration inputs change. Use selective metamorphic/mutation checks only for material changed guards. No broad speculative test matrix.
- Documentation/receipt-only changes: check changed paths, structured document consistency and unchanged functional inputs; reuse prior execution evidence. Do not claim rerun.
- AV-17 original verification allows isolated browser-only contribution exercise; independent human feedback if available. AV-18 actual cold agent if available; isolated input test is not observed cold acceptance. AV-16 retains its original exact external blocker alternative, without claiming measurements. No extra universal reviewer gate.
- AV-21–23 stay conditional; no speculative website, MCP, scheduler or tests.

See JSON execution.sdd_tdd for four coherent work batches, detailed source audit and task-specific verification. Original Definition of done remains binding. Stop only at original acceptance, actual STOP or genuine exhaustion of eligible valuable work. Record exact adopted SHA, observed consumer results and scoped residuals in existing issue #5/receipts. No hosted CI, spend or new settings authority.
