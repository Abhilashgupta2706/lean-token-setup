---
name: lean-plugins
description: Per-project plugin profile. Lists installed plugins with token cost, proposes which to keep or disable for THIS project, applies it locally, enables or disables a plugin on request, and checks for updates (asks first).
---

# Lean Plugins

Every enabled plugin adds descriptions, tools or hooks to every session. This skill trims that per project, reversibly. It never uninstalls anything and never touches user-wide or managed settings.

Facts to respect:
- Enabling or disabling takes effect after the user runs `/reload-plugins` or restarts the session. You cannot hot-load a plugin mid-session. Say so every time.
- Scope is always `--scope local` (this project only, saved in `.claude/settings.local.json`, which should be gitignored).
- Plugins from managed/org settings, built-in plugins (`@builtin`) and `lean-token-setup` itself are never disabled by this skill.

## Mode A: profile (default)
1. Run `claude plugin list`. Collect enabled, non-builtin plugins (including `@synced` ones).
2. Detect project signals by reading file names and dependency lists only: `package.json`, `angular.json`, `firebase.json`, `pyproject.toml`, `requirements.txt`, `Dockerfile`, `.github/`, etc. Do not read secrets or `.env` files.
3. For each candidate run `claude plugin details <name>` (read-only) and note its token cost and what it contains.
4. Show a table: plugin | token cost | what it is for | relevant to this project? (one-line reason) | proposal (keep / disable). Judge relevance only from the plugin's description and the project signals; say plainly when you are unsure, and default to KEEP when unsure.
5. Wait for the user's approval, plugin by plugin if they want. Do not apply anything before a yes.
6. For each approved plugin run `claude plugin disable <name> --scope local`.
7. Write `.claude/lean-profile.json`: `{ "date": "<today>", "disabledLocally": [...], "kept": [...] }`.
8. Offer (ask first) to add at most 8 lines to the project CLAUDE.md under `# Disabled plugins (enable on request)` listing `name - one-line purpose`, so you can suggest enabling one when a task needs it. This costs a few tokens every session; skip it if the user prefers.
9. Tell the user: run `/reload-plugins` or restart, then `/context` and compare with the earlier number.

## Mode B: enable or disable one plugin on request
When the user says "enable X here" or "disable X here":
1. Run `claude plugin enable <name> --scope local` or `claude plugin disable <name> --scope local`.
2. Update `.claude/lean-profile.json`.
3. Remind them to run `/reload-plugins` or restart.
If a task seems to need a locally disabled plugin, SUGGEST enabling it and wait for the user; never enable it silently.

## Mode C: check for updates (always ask first)
1. Run `claude plugin marketplace update` (refreshes marketplace catalogs only).
2. Run `claude plugin list` and report the installed versions.
3. For any plugin the user wants updated run `claude plugin update <plugin>@<marketplace>`.
Warn once: updating a third-party plugin runs new code from its author with the user's permissions. Suggest checking the plugin's changelog or repo first. Never update everything silently.
Background auto-update is a Claude Code setting the user controls (in `/plugin` under Marketplaces, or the Manage plugins dialog in the VS Code extension); this skill does not change it.

## Mode D: restore
Re-enable everything in `.claude/lean-profile.json` with `claude plugin enable <name> --scope local`, or tell the user they can delete the `enabledPlugins` entries in `.claude/settings.local.json`.

## Do not
- Uninstall plugins, edit user or managed settings, or disable `lean-token-setup`.
- Claim a token saving; report the `claude plugin details` numbers and let `/context` before and after decide.
- Disable a plugin you are unsure about.
