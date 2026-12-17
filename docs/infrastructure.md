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
