# Marketplace publishing operations

The canonical [publisher runbook](https://github.com/tinyrobotcompany/custom-skills/blob/main/docs/plugin-publishing.md) lives with the source pipeline. It becomes available when the source publishing PR merges.

Activation order: Simon approves the marketplace bootstrap merge; configure OPENAI_API_KEY and REPO_ADMIN_TOKEN here, plus the scoped publisher App credentials in custom-skills; enable **Allow auto-merge** in this repository's Settings → General → Pull Requests; Simon approves the source PR merge; source CI/security success then creates a generated publication PR here and requests squash auto-merge. All required checks must pass before it merges.

Simon's explicit exception, confirmed on 2026-12-10, authorizes auto-merge only for generated publication PRs. Source PRs and other PRs still require individual approval. The repository setting permits auto-merge; the publisher enables it on the verified generated PR head. No required check, strict main protection or review is bypassed. A failing check leaves the PR open. If all checks have already passed, the publisher can merge the verified head directly under the same exception.

This repository needs no publisher private key. The App is installed on plugins only, with Contents write and Pull requests write. Source Actions uses PLUGIN_PUBLISH_CLIENT_ID and PLUGIN_PUBLISH_APP_PRIVATE_KEY. REPO_ADMIN_TOKEN needs repository Administration write for the strict main ruleset; OPENAI_API_KEY supports the single trusted-base Codex Review. Never put credential values in issues, logs or files.

Review generated provenance and package changes before merging. Same-version edits, missing skills, catalog disagreement and digest mismatches fail validation. Strict up-to-date main checks re-evaluate older PRs against later published versions. Fix content in custom-skills and publish a higher version; do not hand-edit generated files or downgrade versions here.

Missing credentials fail visibly. Do not retry workflows manually without Simon's permission. An existing update PR, even closed, is not automatically reopened. The bootstrap PR has no trusted-base Codex workflow, so it requires human review. Live transfer and protection are unverified until activation and a readback of the GitHub ruleset.
