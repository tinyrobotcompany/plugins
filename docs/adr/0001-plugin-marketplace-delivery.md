# ADR 0001: Generated GitHub marketplace

Date: 2026-12-04. Status: implemented for review; pending approved merges and credentials.

The [source ADR](https://github.com/tinyrobotcompany/custom-skills/blob/main/docs/adr/0001-plugin-marketplace-delivery.md) owns the cross-repository decision and alternatives. It is published with the source PR.

This repository distributes self-contained Markdown/JSON plugins for Claude Code and Codex. Source skills stay in custom-skills. Its validated main pushes create update PRs using a GitHub App restricted to this repository. Under Simon's explicit exception confirmed on 2026-12-10, generated publication PRs may auto-merge once all required checks pass. Source PRs and other PRs remain separate explicit owner decisions. This avoids duplicate hand-maintained skill content and direct main writes, at the cost of a second PR and one-time App setup. Node 22 and shell provide offline validation; no hosted service, MCP server or Azure resource is created.

Provenance records source repository ID, exact SHA and package digest. Content changes require increasing plugin versions. Restore old content through a new higher version rather than lowering the version. Revisit when adding executable hooks, MCP credentials or binary artifacts. Live delivery remains unverified until credentials and approved merges activate it.
