# Tiny Robot Company Plugins

A public Git-backed marketplace for Claude Code and Codex. Source skills and plugin metadata live in [custom-skills](https://github.com/tinyrobotcompany/custom-skills); this repository receives generated packages through reviewed pull requests.

## Availability and installation

Security and Compliance 0.1.0 is listed in both marketplace catalogs. It bundles ethical-hacking, gdpr-compliance-review and eu-ai-act-compliance-review, with their full references. No MCP server or account connection is bundled.

The validator also supports the planned Azure Architecture and Assurance, Software Architecture, Engineering Delivery, and Agent Development and MCP bundles. They are not yet published. Their complete skill membership and staged Azure and Engineering Delivery releases are documented in [publishing operations](docs/plugin-publishing.md#bundle-content-contracts); installation becomes available when their generated packages reach the catalogs.

Add this marketplace and install the plugin in Claude Code:

```text
/plugin marketplace add tinyrobotcompany/plugins
/plugin install security-and-compliance@tinyrobot-plugins
```

For Codex CLI:

```sh
codex plugin marketplace add tinyrobotcompany/plugins
codex plugin add security-and-compliance@tinyrobot-plugins
```

Start a fresh session after installation. Confirm all three skills are available. If individual copies are already enabled, choose one installation route in host settings to avoid duplicate discovery. Updates follow each client's marketplace refresh and installation behavior, not an automatic edit to the user's local skills.

These are repository-marketplace installation instructions, not a claim of listing in either vendor's official directory. Format and installation references: [OpenAI packaging](https://developers.openai.com/plugins/build/plugins), [Codex developer commands](https://learn.chatgpt.com/docs/developer-commands), [Claude marketplaces](https://code.claude.com/docs/en/plugin-marketplaces).

## Contributing and provenance

Change skill content in custom-skills, bump the plugin version and add a changeset there. On approved main merges, its publisher waits for exact-commit CI and security and opens a distribution PR here. Generated publication PRs may auto-merge after all required checks pass, under Simon's explicit exception confirmed on 2026-12-10. Source PRs and other PRs still require his individual merge approval. Keep **Allow auto-merge** enabled in this repository's Settings → General → Pull Requests; this setting permits auto-merge but does not enable it for every PR. Do not edit generated skill files here. A provenance.json in each published package records its source repository ID, full commit SHA and SHA-256 digest; validation rejects mismatched content, incomplete skills, host-manifest disagreement, unsafe catalog paths and same-version edits.

[Publishing operations](docs/plugin-publishing.md) documents one-time credentials, activation and failures. [ADR 0001](docs/adr/0001-plugin-marketplace-delivery.md) records the source/distribution boundary. The initial package was generated from validated custom-skills main using its packaging scripts. Automatic transfer still needs a successful publisher run; initial runs stopped when later merges superseded their source commits.

## Repository checks and releases

Use Node.js 22 and Git. Once per clone, run `sh scripts/setup-hooks.sh`; confirm `git config core.hooksPath` reports `.githooks` in each worktree. The pre-commit hook tests the staged snapshot. CI uses the same `sh scripts/test.sh` command. Empty suites, missing tools, failing tests or Node line coverage below 80% fail validation. Run `sh scripts/security.sh` for checksum-verified Gitleaks history/staged scanning, dependency audit where present and action/permission policy checks. CodeQL and its high-severity SARIF gate run in GitHub Actions.

| Trigger | Visible checks |
| --- | --- |
| Feature branch push | Branch Validation; Branch Security Scan |
| PR to main | Branch Name; PR Title (Conventional Commits); CI Required; Security Audit Required; Codex Review; Code scanning results |
| Main push | CI Required; Security Audit Required; Code scanning results |
| CI success on main | Create Release, after successful security validation |
| Required-check configuration changes on main | Apply Required Checks |

A typical PR displays eight checks including its branch checks. Exactly five are required: Branch Name, PR Title (Conventional Commits), CI Required, Security Audit Required and Codex Review. The ruleset is strict, allows no bypass and requires a PR with resolved conversations; a sole maintainer need not approve their own PR. Codex review uses trusted base scripts and the exact head diff, fails closed, and runs on opening, reopening, every push and ready-for-review. It uses OPENAI_API_KEY only in its provider step, defaults to gpt-5.5 and accepts CODEX_REVIEW_MODEL as an optional variable. The bootstrap PR adding that workflow needs human review because its base does not contain it.

Every releasable PR adds a human-readable `.changeset/<name>.md` with YAML frontmatter `"plugins": patch`, `minor` or `major`. README, LICENSE and docs-only changes are exempt. Workflow logic and scripts need a note. Release consumes all notes added or modified since the previous release, uses the highest bump, tags the exact validated main commit and publishes complete notes. Retries reuse an existing tag/release; no manual workflow rerun is implied. Repository releases and individual plugin versions are separate.

REPO_ADMIN_TOKEN (repository Administration write) is needed to apply main protection. OPENAI_API_KEY is needed for review. Configure credentials before activation; missing values fail visibly. The committed ruleset is a definition, not proof of active GitHub enforcement. See [publishing operations](docs/plugin-publishing.md) for the cross-repository App setup, activation order and recovery. No GitHub Environments or Azure services are introduced.
