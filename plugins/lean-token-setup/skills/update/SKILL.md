---
name: update
description: Update the lean-token plugins to the latest version, then offer to clean up leftovers from older versions (0.8.0 worker, reviewer, env var, global explorer rule). Asks before every change.
disable-model-invocation: true
---

# Update lean-token-setup

Two parts: update the plugin, then optionally tidy files an older version created. Ask before each step. Never change anything the user did not approve.

## First: check where you are
If the current working directory is the user's home directory (`~`, `C:\Users\<name>`), `./.claude` and `~/.claude` are the same folder, so a "project" file written in Part 2 (such as `Explore.md`) would become a user-level file that applies to every project. A user-level `Explore` override is untested. Tell the user this before Part 2, and ask whether to skip creating `Explore.md` (recommended) or continue. Part 1 (updating) is safe from any folder.

## Part 1: update the plugin
Updating runs new code from the plugin author with the user's permissions. Say that once and point to the changelog: https://github.com/Abhilashgupta2706/lean-token-setup/blob/main/CHANGELOG.md
1. Run `claude plugin marketplace update` (refreshes the catalogs only).
2. Run `claude plugin list` and show the installed versions of `lean-token-setup` and `lean-token-usage`.
3. Find the latest version. Read `version` from each plugin's `plugin.json` in the refreshed marketplace copy (look under `~/.claude/plugins/marketplaces/lean-token-tools/plugins/<plugin>/.claude-plugin/plugin.json`; if that path does not exist, search that marketplace folder for `plugin.json`), or run `claude plugin list --json --available` if that shows it. Compare with the installed version from step 2.
   - If every installed version equals the latest, say "Already up to date" with the versions, do NOT offer the update commands, and go straight to Part 2 (cleanup) if the user wants it.
   - If you cannot determine the latest version, say so and offer to run the update anyway: `claude plugin update` is harmless when current (it prints that the plugin is already at the latest version).
   - Otherwise, show installed versus latest and, if the user agrees, run `claude plugin update lean-token-setup@lean-token-tools`, and the same for `lean-token-usage@lean-token-tools` if installed. Update only the plugins that are behind.
4. Tell the user: the new version applies after `/reload-plugins` or a restart. You cannot hot-load it in this session. If `claude plugin update` is not available in their Claude Code version, they can use `/plugin`, open Marketplaces, and update from there.
Unless everything is already up to date, also print these terminal commands for the user, so they can update without Claude:

```
claude plugin marketplace update lean-token-tools
claude plugin list
claude plugin update lean-token-setup@lean-token-tools
claude plugin update lean-token-usage@lean-token-tools
```
These are plain arguments, so they are identical in PowerShell, cmd, bash and zsh. Run them in a normal terminal, then restart Claude Code (or `/reload-plugins` inside a session). In scripts without a terminal add `--yes` to `claude plugin update`. `claude plugin update` takes `--scope user|project|local` if the plugin is installed in more than one scope (default: auto-detect). Checked against `claude plugin --help` on Claude Code 2.1.341, and run in Windows PowerShell 5.1 (lean-token-setup 0.8.0 to 0.8.1; not run in cmd, bash or zsh).

Also mention that background auto-update is a Claude Code setting they control (in `/plugin`); this skill does not change it.

## Part 2: clean up leftovers from 0.8.0 (offer, do not assume)
Version 0.8.0 created things that 0.8.1 and later treat as optional. Look for each one, report what you find, and ask before removing each item separately. Make a backup copy (`<file>.bak`) before editing a file.
- `./.claude/agents/worker.md` and `./.claude/agents/reviewer.md`: in our tests they cost more and were not better. Safe to delete if the user did not customize them.
- `./.claude/settings.json`: an `env.CLAUDE_CODE_SUBAGENT_MODEL` entry set to `sonnet`. Two replications showed no effect on subagent models. Remove only that key and keep every other key.
- `./.claude/agents/explorer.md` (project) and `~/.claude/agents/explorer.md` (user): the old name. The built-in agent is overridden only by an agent named exactly `Explore`; if `./.claude/agents/Explore.md` is missing, offer to create it from the plugin's `Explore` template (see the main setup skill, Step 4).
- `~/.claude/CLAUDE.md`: the block between `<!-- lean-token-setup:start -->` and `<!-- lean-token-setup:end -->` may still name `explorer`. Offer to replace it with the current text from the main setup skill (Step 2d), or to remove just that block. Do not touch any other line.
Never delete a file the user has edited without showing the difference first. If nothing is found, say so.

## Part 3: refresh the CLAUDE.md block
If `./CLAUDE.md` (or `./.claude/CLAUDE.md`) contains `<!-- lean-token-setup:project:start -->`, offer to replace only the text between its markers with the current block below, keeping a `.bak`.

```
<!-- lean-token-setup:project:start -->
## Token habits (lean-token-setup)
- Normal work: stay on Sonnet at the default effort. Measured: an Opus main thread cost 1.7 to 2.6 times as much for the same results. Switch with /model opus only for hard design or reasoning.
- Reading or searching many files or folders: use the Explore agent by name, one per folder, in parallel. Measured: this was the one big saving (for example USD 0.65 vs USD 3.35 on 20 folders).
- Small edits, reviews and quick questions: do them in the main thread, no subagents (worker and reviewer agents cost more in our tests).
- Effort: low showed no clear saving in our tests. Avoid max and xhigh for routine work (Anthropic's advice that max can overthink; we did not measure xhigh).
- Between unrelated tasks use /clear; on long ones use /compact (Anthropic's advice, not measured by us).
<!-- lean-token-setup:project:end -->
```
 If there is no block, offer to add one using the same three-way choice as Step 1b (add at the top, overwrite with a .bak, or skip). Never change lines outside the markers. Respect the home-directory check above.

## Do not
- Update, delete or edit anything without a clear yes for that item.
- Tag, release or push anything.
- Claim a saving. What was measured is in benchmark/RESULTS.md in the repo.
