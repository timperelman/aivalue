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

Supabase and R2 have dated documentary pricing observations in the catalogue; other entries remain discovery leads. R2 has billable overages and an announced 2027 price increase. No provider is approved for sensitive plaintext by this catalogue. Neon and Supabase privacy terms require scoped contractual review before comparative claims. Self-hosting is a candidate exit strategy, not proof of privacy or compatibility.

This domain does not yet participate in the inference decide CLI. No account creation, paid usage, hosted CI or operational tests are authorized by this documentation.
