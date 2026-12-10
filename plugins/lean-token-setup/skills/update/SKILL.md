---
name: update
description: Update the lean-token plugins to the latest version, then offer to clean up leftovers from older versions (0.8.0 worker, reviewer, env var, global explorer rule). Asks before every change.
disable-model-invocation: true
---

# Update lean-token-setup

Two parts: update the plugin, then optionally tidy files an older version created. Ask before each step. Never change anything the user did not approve.

## Part 1: update the plugin
Updating runs new code from the plugin author with the user's permissions. Say that once and point to the changelog: https://github.com/Abhilashgupta2706/lean-token-setup/blob/main/CHANGELOG.md
1. Run `claude plugin marketplace update` (refreshes the catalogs only).
2. Run `claude plugin list` and show the installed versions of `lean-token-setup` and `lean-token-usage`.
3. If the user agrees, run `claude plugin update lean-token-setup@lean-token-tools`, and the same for `lean-token-usage@lean-token-tools` if installed.
4. Tell the user: the new version applies after `/reload-plugins` or a restart. You cannot hot-load it in this session. If `claude plugin update` is not available in their Claude Code version, they can use `/plugin`, open Marketplaces, and update from there.
Also mention that background auto-update is a Claude Code setting they control (in `/plugin`); this skill does not change it.

## Part 2: clean up leftovers from 0.8.0 (offer, do not assume)
Version 0.8.0 created things that 0.8.1 and later treat as optional. Look for each one, report what you find, and ask before removing each item separately. Make a backup copy (`<file>.bak`) before editing a file.
- `./.claude/agents/worker.md` and `./.claude/agents/reviewer.md`: in our tests they cost more and were not better. Safe to delete if the user did not customize them.
- `./.claude/settings.json`: an `env.CLAUDE_CODE_SUBAGENT_MODEL` entry set to `sonnet`. Two replications showed no effect on subagent models. Remove only that key and keep every other key.
- `./.claude/agents/explorer.md` (project) and `~/.claude/agents/explorer.md` (user): the old name. The built-in agent is overridden only by an agent named exactly `Explore`; if `./.claude/agents/Explore.md` is missing, offer to create it from the plugin's `Explore` template (see the main setup skill, Step 4).
- `~/.claude/CLAUDE.md`: the block between `<!-- lean-token-setup:start -->` and `<!-- lean-token-setup:end -->` may still name `explorer`. Offer to replace it with the current text from the main setup skill (Step 2d), or to remove just that block. Do not touch any other line.
Never delete a file the user has edited without showing the difference first. If nothing is found, say so.

## Do not
- Update, delete or edit anything without a clear yes for that item.
- Tag, release or push anything.
- Claim a saving. What was measured is in benchmark/RESULTS.md in the repo.
