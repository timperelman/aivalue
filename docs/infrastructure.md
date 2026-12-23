# Infrastructure selection

Use the [canonical discovery catalogue](../registry/infrastructure-leads.json). Documentary pricing is not operational qualification. Unknown eligibility, commercial rights, privacy or spending limits fail closed when required.

| Workload | Candidate resources | Required safeguards |
|---|---|---|
| Public or synthetic application data | Neon, Supabase, D1, Turso | Verify quota, commercial terms and overage |
| Public APIs and demos | Workers, Vercel, Netlify, Spaces | Verify CPU, traffic, commercial eligibility |
| Public research computation | Colab, Kaggle, CI | Verify resource and acceptable-use limits |
| Public research publication | Zenodo, OSF, GitHub Releases, Hub | Verify publication rights and retention |
| Confidential backups | R2, B2, encrypted drive candidates | Encrypt locally, keep keys independent, test restore |
| Confidential computation or databases | Controlled local infrastructure; hosted candidates only after qualification | Verify scoped confidentiality, training, secondary use, access, retention and legal requirements |

Data sensitivity (public, confidential, restricted) is independent of encryption. Provider-managed encryption at rest is not zero knowledge. Client encryption protects stored content only while keys and plaintext stay outside the provider; metadata and availability remain exposed. Decrypting on ordinary hosted compute defeats that storage confidentiality boundary. No claim that any listed provider sells or trains on customer content follows from unknown contractual protections.

Dated pricing and contractual observations are recorded independently; see the [generated comparison](comparisons/infrastructure.md). An unverified lead may contain qualified observations without being operationally qualified. No provider is approved for sensitive plaintext. Self-hosting is a candidate exit strategy, not proof of privacy or compatibility.

## Decision consumer

Run `node scripts/registry.mjs infra examples/criteria/infrastructure-commercial.json` from the repository root. The `infra` command uses the same explicit-date and fail-closed evidence principles as inference selection, but keeps infrastructure service and quota semantics separate. Use `validate`, `test`, `generate` and `check` for the catalogue and generated comparison.

Criteria specify `as_of`, optional exact `ids` and `categories`, and a nonempty `requirements` array. Fact requirements match an exact predicate and scope; quota requirements match an exact metric name. Price and soft-limit metrics are not admitted as minimum quotas. Missing, stale and conflicting evidence is undetermined. A known violated requirement makes a candidate ineligible; eligibility means only the supplied predicates are satisfied by current documentary evidence. All records retain operational qualification false. Unknown requested IDs and categories are returned explicitly. Multiple quota predicates do not establish simultaneous workload feasibility. No implicit currency conversion, general legal approval, or cross-product inference is performed.

Available typed facts are declared in individual observations, including ordinary commercial primary site eligibility under a free plan, whether all standard platform operational data is in the deployment region, and unconditional customer notification under a specified corporate request policy. A notification policy may exclude emergencies or legally prohibited notices; customer notice differs from end-user notice. Corporate jurisdiction, data location, provider access, and statutory disclosure powers are distinct. See `jurisdiction_observations` in the catalogue for limited legal-source findings; comprehensive legal and contract applicability assessment remains required.

No account creation, paid usage, hosted CI or operational tests are authorized by this documentation.

## Concrete workload triage: public commercial starter site

A small organization can use one decision input before selecting a free hosting plan: does its **entire team’s estimated monthly workload** fit the provider's documented shared meter and retain an explicit reserve, while the plan permits an ordinary commercial primary site? This is narrower than a production capacity forecast. The [FinOps Foundation State of FinOps 2026 survey](https://data.finops.org/) identifies spend forecasting and workload optimization as current practitioner concerns; this is a demand signal for decision support, not proof that small commercial-site operators will buy this tool. Netlify already provides its own calculator and usage dashboard; AIValue's incremental value is presenting the scoped commercial-use predicate and auditable shared-meter fit in the same explicit multi-candidate query, retaining unknowns instead of substituting a price comparison.

Use the additive typed `free_meter_pool_fit` criterion with the exact named pool, scope, `usage_scope: all_team_projects_billing_cycle`, all documented meters and an explicit minimum remaining credit reserve. Quantity inputs are decimal strings with up to six fractional places; count meters require integer strings. The answer has exact rational credit quantities (integer numerator/denominator as strings), not currency or rounded invoice estimates. It refuses to treat missing or additional meters as zero, and stale/conflicting schedule evidence as current. The validated typed budget covers all six documented credit-meter axes for the standard Netlify credit-based Free plan, not older plans, Enterprise, separate account fees, add-ons, other limits or undisclosed workloads. Ordinary production deploy events are separate from web traffic generated by previews, and forms submissions themselves are not charged under the documented plan. Web requests include assets, redirects, preview and branch traffic; bandwidth includes web and database traffic; non-server compute includes functions, previews, Agent Runners and database compute. No overlap should be double-counted. AI usage input is the documented model-usage USD measure, not an invented conversion of tokens or credits. Do not send confidential data.

```sh
node scripts/registry.mjs infra examples/criteria/infrastructure-static-credit-budget.json
```

The included example is hypothetical, not a measured account: 2 successful production deploys, 5 GB of total bandwidth, 50,000 total web requests, no metered compute/server/AI usage, and 60 credits reserved. Under the [Netlify standard credit-based rate schedule and Free limit](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/how-credits-work/) observed 2026-12-23, that is 140 projected credits and 160 remaining out of 300. The documented hard exhaustion threshold pauses all team projects; an estimate of exactly 300 is therefore not treated as fitting even if reserve is zero. The example returns documentary eligible for Netlify, ineligible under the specified ordinary commercial-primary-site free-plan criterion for Vercel Hobby and GitHub Pages, with their unavailable comparable metered budgets explicitly undetermined. This is not a market-wide winner, operational qualification, guaranteed availability, measured traffic, accounting invoice, legal approval or a promise of a free production site. A different free-provider pool requires its own source-qualified typed observation; do not fabricate comparable rates.

Pilot decision: produce a source-linked fit/no-fit/undetermined report for a volunteer-provided, nonconfidential workload scenario before any deployment. Compare against the provider's own calculator and observed team's aggregate billing meter only if separately authorized. No subscriptions, auto-recharge, payment actions, or hosted CI.
