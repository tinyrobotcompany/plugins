# Marketplace publishing operations

The canonical [publisher runbook](https://github.com/tinyrobotcompany/custom-skills/blob/main/docs/plugin-publishing.md) lives with the source pipeline. It becomes available when the source publishing PR merges.

Activation order: Simon approves the marketplace bootstrap merge; configure OPENAI_API_KEY and REPO_ADMIN_TOKEN here, plus the scoped publisher App credentials in custom-skills; enable **Allow auto-merge** in this repository's Settings → General → Pull Requests; Simon approves the source PR merge; source CI/security success then creates a generated publication PR here and requests squash auto-merge. All required checks must pass before it merges.

Simon's explicit exception, confirmed on 2026-12-10, authorizes auto-merge only for generated publication PRs. Source PRs and other PRs still require individual approval. The repository setting permits auto-merge; the publisher enables it on the verified generated PR head. No required check, strict main protection or review is bypassed. A failing check leaves the PR open. If all checks have already passed, the publisher can merge the verified head directly under the same exception.

Simon's subsequent merge condition requires every Codex finding to be resolved, not just Critical or High findings. The required Codex Review check therefore fails for Critical, High, Medium and Low findings. Its tests exercise every severity and still allow a completed review with no findings. This stricter base-commit policy must merge before publishing further source releases. Publication PRs #10–#14 used the older Critical/High-only policy; their content findings are being corrected in the authoritative source and published with increased versions.

This repository needs no publisher private key. The App is installed on plugins only, with Contents write and Pull requests write. Source Actions uses PLUGIN_PUBLISH_CLIENT_ID and PLUGIN_PUBLISH_APP_PRIVATE_KEY. REPO_ADMIN_TOKEN needs repository Administration write for the strict main ruleset; OPENAI_API_KEY supports the single trusted-base Codex Review. Never put credential values in issues, logs or files.

Review generated provenance and package changes before merging. Same-version edits, missing skills, catalog disagreement and digest mismatches fail validation. Strict up-to-date main checks re-evaluate older PRs against later published versions. Fix content in custom-skills and publish a higher version; do not hand-edit generated files or downgrade versions here.

## Bundle content contracts

`scripts/plugin-content.json` records the accepted skill directories and complete asset lists, inspected from custom-skills commit `0a75fae0c7e9441e29ad01cc894d8b863b2b7a9f`. The validator requires every listed file to be nonempty and rejects any unlisted file, including executable hooks and extra skills. The separate test inventory preserves the expected package paths. A future skill asset addition or removal requires a reviewed contract update here before publishing its new source version. Package identity must match its directory; both host manifests must match the portable name, version and description.

| Package | Complete skill membership |
| --- | --- |
| Security and Compliance | ethical-hacking, eu-ai-act-compliance-review, gdpr-compliance-review |
| Azure Architecture and Assurance | azure-architecture, azure-landing-zone, azure-networking, azure-mcp, azure-security-best-practices, azure-well-architected-framework, assurance-engineering |
| Software Architecture | application-architecture-patterns, app-design-principles, clean-architecture, domain-modeling, api-design, non-functional-requirements, architecture-decision-records, twelve-factor-app |
| Engineering Delivery | branch-discipline, clean-code, test-driven-development, pull-request-review, repository-bootstrap, github-mcp, gh-project-ops, production-incident-root-cause |
| Agent Development and MCP | microsoft-agent-framework, microsoft-agent-framework-mcp, mcp-servers |

Registration in this validator does not publish a package or add it to the catalogs. Availability is determined by the generated catalogs on main. UI/UX remains a standalone skill.

The initial Azure publication is split into two coherent versions because its full content exceeds the 120,000-character review limit. Version `0.1.x` contains the four foundation skills (azure-architecture, azure-landing-zone, azure-networking, azure-mcp); its source README must state that scope. Version `0.2.0` and later contain all seven skills, adding security, Well-Architected and assurance. Publish the foundation version first, let its required checks and auto-merge finish, then approve the source expansion PR. Each version follows the same build, provenance, catalogs, checks and auto-merge procedure. No review input is truncated and no limit is raised.

Engineering Delivery follows the same two-release sequence: `0.1.x` contains branch-discipline, pull-request-review, repository-bootstrap, github-mcp, gh-project-ops and production-incident-root-cause; `0.2.0` adds clean-code and test-driven-development. Its initial full publication diff measured 122,116 characters, also above the limit. The standalone skills and their engineering requirements remain available during this short transition. Source publication measures the complete proposed Git diff and rejects anything over a conservative 110,000-character limit before opening its PR.

Missing credentials fail visibly. Do not retry workflows manually without Simon's permission. An existing update PR, even closed, is not automatically reopened. The bootstrap PR has no trusted-base Codex workflow, so it requires human review. Live transfer and protection are unverified until activation and a readback of the GitHub ruleset.
