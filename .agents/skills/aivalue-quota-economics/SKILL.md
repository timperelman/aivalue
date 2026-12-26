---
name: aivalue-quota-economics
description: Evaluate subscription quotas, prepaid balances and metered inference costs using native AIValue decision contracts.
---

Read AGENTS.md, docs/decision.md, registry/metrics.json and relevant quota/portfolio sections of docs/intelligence-value-frontier.md. Use provider-maintenance for evidence writes.

- Identify actual fee, deposit, expiry, tax, renewal, refund, account tier, model eligibility and billing period separately. Preserve original currencies.
- Partition uncached input, cached reads, writes and output without double counting. Use exact decimal rates; unknown nonzero components abstain. Distinguish regular and promotional prices.
- Recover debit basis, model multipliers, shared pool, all simultaneous windows, prior usage, reset and overflow. Never sum mutually exclusive full-plan allowances or extrapolate weekly limits into monthly entitlement.
- Run native quota and decide with explicit workload and basis; use supported fields from the metric dictionary. If a daily window or portfolio is unsupported, preserve evidence and label any external calculation conditional, not native feasibility.
- Compare incremental cash, usable balances, avoidable renewal, unmet demand and accepted-task cost separately. Preserve ties and unknowns. No purchase or activation implied.
- Verify arithmetic against stored evidence, boundary cases at exact cap and above cap, and missing component cases. Reuse existing tests and native consumer; do not create a parallel calculator unless a material missing capability is authorized.

For key-bound prepaid balances, inspect transferability, credential replacement cost, lost-key recovery, ordinary refund conditions and shutdown refunds separately. Do not assume unused balance remains usable after rotation or treat a conditional refund as cash.

Check payment-dispute suspension separately from balance expiry and refund eligibility. A positive balance is not necessarily accessible during a dispute. Cite the actual refund-policy section; do not infer uninterrupted service from nonexpiring credits.

For context-dependent tariffs, identify the threshold input definition and whether the higher rate applies to the whole request or only excess tokens. Preserve separate cache-write durations and account-shared free daily allowances. Test exactly at and immediately above the threshold; aggregate monthly token counts alone cannot determine per-request tier costs. Keep conditional launch rates outside unconditional regular-price decisions when the native consumer cannot express these predicates.
