# Marketplace publishing operations

The canonical [publisher runbook](https://github.com/tinyrobotcompany/custom-skills/blob/main/docs/plugin-publishing.md) lives with the source pipeline. It becomes available when the source publishing PR merges.

Activation order: Simon approves the marketplace bootstrap merge; configure OPENAI_API_KEY and REPO_ADMIN_TOKEN here, plus the scoped publisher App credentials in custom-skills; Simon approves the source PR merge; source CI/security success then creates an update PR here. Simon separately approves that package PR. The initial catalogs intentionally contain no unreleased package.

This repository needs no publisher private key. The App is installed on plugins only, with Contents write and Pull requests write. Source Actions uses PLUGIN_PUBLISH_CLIENT_ID and PLUGIN_PUBLISH_APP_PRIVATE_KEY. REPO_ADMIN_TOKEN needs repository Administration write for the strict main ruleset; OPENAI_API_KEY supports the single trusted-base Codex Review. Never put credential values in issues, logs or files.

Review generated provenance and package changes before merging. Same-version edits, missing skills, catalog disagreement and digest mismatches fail validation. Strict up-to-date main checks re-evaluate older PRs against later published versions. Fix content in custom-skills and publish a higher version; do not hand-edit generated files or downgrade versions here.

Missing credentials fail visibly. Do not retry workflows manually without Simon's permission. An existing update PR, even closed, is not automatically reopened. The bootstrap PR has no trusted-base Codex workflow, so it requires human review. Live transfer and protection are unverified until activation and a readback of the GitHub ruleset.
