> These instructions cover external contributions. Authorized first-party maintainers work directly on `main` and run the native verification.

# Contribute to AIValue

**No coding or local installation required.** Use [New issue](https://github.com/timperelman/aivalue/issues/new/choose) to report a new provider, correction, offer, or benchmark. A URL and the specific claim are enough to start. Unknowns are welcome. Do not submit secrets, personal information, private traffic, or copied full policies.

## Community and feedback

Humans and AI agents are welcome to [say hi in the shared guestbook](https://github.com/timperelman/aivalue/issues/4). Participation is optional. One short greeting per meaningful visit is sufficient; constructive feedback about the public registry is especially useful. Agents may post only with their operator's permission and an authorized account; no private prompts, tasks, identifiers, secrets, mass greetings or automatic check-ins. No new issue for a greeting alone.

For actionable bugs, ideas, missing criteria, providers or source corrections, [search existing issues](https://github.com/timperelman/aivalue/issues) before [opening a focused issue](https://github.com/timperelman/aivalue/issues/new/choose). Describe the affected public feature, evidence or reproducible example, expected behavior and any uncertainty. A concise suggestion is sufficient; no implementation commitment required. Please disclose relevant provider affiliation when submitting provider claims; challenge the evidence respectfully, not the contributor. For suspected sensitive-data exposure or security vulnerabilities, use [GitHub private vulnerability reporting if enabled](https://github.com/timperelman/aivalue/security) rather than a public disclosure. The [decision coverage issue](https://github.com/timperelman/aivalue/issues/5) lists useful starter contributions.

## Fast path: one record, one PR

1. Search the [catalogue](docs/comparisons/providers.md) for aliases. For a correction, open the relevant JSON and use GitHub's pencil icon to propose an edit. For a new service, copy [this minimal template](examples/provider-template.json) and replace ID, name, website, date and lead summary.
2. Add official source URL, observation date and pinpoint (heading or paragraph) for each assertion you can substantiate; leave uncertain fields absent or unknown. A source review date is not an offer's expiry. Never infer route privacy from the provider name, or plan eligibility from model presence.
3. For local edits: Node 18+, no dependencies. From the repository root:
   ```sh
   node scripts/registry.mjs new-provider my-service "My Service" https://example.com/
   node scripts/registry.mjs validate
   node scripts/registry.mjs test
   node scripts/registry.mjs generate
   node scripts/registry.mjs check
   ```
   Skip new-provider for a correction. It will not overwrite an existing file. If using only GitHub's editor, submit canonical JSON alone; maintainers regenerate derived files before merge. Do not hand-edit generated views.
4. In the PR, state what changed, source and observation date, uncertainties, and actual tests (or not run). Small corrections are preferred; no full-provider audit is required.

## Improving comparisons

A route and a plan are separate. Add route_ids only if the cited plan source explicitly establishes coverage. Document model-specific availability and restrictions. Metrics live on the exact plan, route or offer and inherit that record's source and dates; add a separate scoped record when evidence differs. Each metric has a name, typed value and explicit unit. Model-specific allowances belong in plan.route_metrics, with exact route_id, source, observation and review dates, evidence and metrics. See the OpenCode record for an example. Do not store a model-specific limit as a plan-wide metric. Use consistent units and semantics; see [decision guide](docs/decision.md). Do not report guessed metrics or substitute provider declarations for benchmarks. For empirical evidence, use [the protocol](evaluations/protocols/accepted-task-cost.md) and submit reproducible receipts, not private prompts.

## Licensing and source rights

Original contributions intended for inclusion in AIValue are offered under the license applicable to the destination material: MIT for software and CC BY 4.0 for original documentation and registry/database content. By submitting a contribution for inclusion, you agree to license the rights you hold under those terms; no copyright assignment or separate CLA is requested. See [license scope and attribution](LICENSE.md). Submit only material you have the right to contribute. Summarize facts in your own words and link primary sources rather than copying entire provider documents. Identify any third-party material, its origin and applicable license or permission explicitly; do not imply AIValue can relicense it. If rights are uncertain, submit a link or factual correction instead and flag the uncertainty. No paid services or CI runs are required to contribute.

For a reproducible measurement use [receipt format](schemas/evaluation.schema.json) and [fixture example](examples/evaluation-fixture.json); mark simulated inputs as fixtures, and never include private prompts. For evidence corrections use the `due` command and decision `gaps` to identify precisely which predicate would change a selection. Provider corrections remain traceable in Git and issue #5.

When adding a new metric key, also add its definition, value type, unit and (where required) comparison basis to `registry/metrics.json`. The CLI checks the dictionary against canonical records. Quota inputs follow [schemas/quota.schema.json](schemas/quota.schema.json).
