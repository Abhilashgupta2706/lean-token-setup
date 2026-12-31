---
name: help
description: Show what every lean-token-setup command does and how it helps.
disable-model-invocation: true
allowed-tools: Read
---

First read the file `${CLAUDE_PLUGIN_ROOT}/.claude-plugin/plugin.json` with the Read tool and take its `version` field. If that path does not resolve or the file cannot be read, use the version "unknown (could not read plugin.json; run `claude plugin list` in a terminal)". Do not guess a version. Then print the text below to the user exactly as written, with the first line's `VERSION` replaced by the version you found. Run no other tools and add no commentary before or after it.

# lean-token-setup VERSION: what each command does

Installed version: VERSION (read from the plugin you are running, not from the marketplace). To see the latest and the other plugin, run `claude plugin list` in a terminal; to update, run /lean-token-setup:update.

**/lean-token-setup:lean-token-setup** (run once per project)
- Audits and slims CLAUDE.md (makes a backup, asks before rewriting).
- Adds a project `Explore` agent on Haiku with a turn cap (it replaces the built-in Explore in this project). Also adds an untested Sonnet `Editor` agent for edits (never overwrites one). The subagent env var, worker and reviewer are optional extras, off by default.
- Reports other always-on overhead (plugins, MCP servers, skills) without changing it.
- Optional, asks first: adds a short delegation rule to your user-level ~/.claude/CLAUDE.md so every project is told to send read-heavy work to the Explore agent by name and keep design in the main thread. It adds about 150 tokens to every session, is advice the model can ignore, and its effect is not measured yet. Undo by deleting the text between its markers.
- Helps mainly on tasks that use subagents (cheaper models, smaller read-only agents, turn caps). Little change is expected for plain chats without subagents.

**/lean-token-setup:lean-plugins** (once per project, then whenever you like)
- Lists installed plugins with their token cost and proposes keep or disable for THIS project.
- Applies only what you approve, project-local, so other projects keep their plugins. Nothing is uninstalled.
- Say "enable X here" or "disable X here" at any time. It can also check for plugin updates (asks first) and restore everything.
- Helps by loading fewer plugin descriptions and tools each session.

**/lean-token-setup:update**
- Updates the plugins (asks first; an update runs new code from the author) and tells you to run /reload-plugins.
- From a terminal (PowerShell, cmd, bash or zsh): `claude plugin marketplace update lean-token-tools`, then `claude plugin update lean-token-setup@lean-token-tools`, then restart or /reload-plugins.
- Offers to remove leftovers that version 0.8.0 created (worker, reviewer, the subagent env var, the global explorer rule), asking before each one.

**/lean-token-usage:usage** (separate plugin, install it with: claude plugin install lean-token-usage@lean-token-tools)
- Shows tokens used per model (main thread and subagents) in this project's latest session, from the transcripts.
- Shows what ran, not what was saved, with a bar for the share of tokens that ran on other models (measured), split into subagents and main-thread turns after a model switch.
- Adds a one-line hint when one session was very long.
- Optional: add --price-ratio <R> (your own assumption of how many times pricier the main model is) for a tentative upper-bound estimate. In our one early test that method said 42% where the measured saving was 30% (that 30% did not replicate, so treat the estimate as unreliable).

**/lean-token-setup:help**
- Shows this page and the installed version of lean-token-setup (0.11.2 and later; untested: if the version cannot be read it says so instead of guessing).

## What to use when
Measured by us (small samples, one repo per test, one machine; numbers in benchmark/RESULTS.md):
- **You want to search or summarize many folders or files:** say "Use the Explore agent, one per folder, in parallel ...". With the project Explore agent this was cheaper in every test (for example USD 0.65 vs USD 3.35 on a 20-folder fan-out). If you do not name it, Claude usually does not delegate and nothing changes.
- **You have many large plugins enabled:** run /lean-token-setup:lean-plugins and disable the ones this project does not need. Seven large plugins cost about 21% more on a trivial prompt. Small plugins save little.
- **Delegation lines in the CLAUDE.md block (0.10.0, untested preference, not a measured saving):** Claude is told to use Haiku agents for read-only work, the `Editor` agent (Sonnet, 0.11.0, untested) for edits and test runs, keep the main chat short and answer briefly. Delete those lines between the markers to opt out.
- **A small edit, a review, or a quick question (measured):** just ask in the main chat if you removed those lines. Our worker and reviewer agents cost more and were not better, so they are off by default.
- **Check what happened:** /lean-token-usage:usage shows tokens per model; Claude Code's built-in /usage shows cost and plan limits.

Anthropic's advice that we did NOT measure (but the long conversation itself was the biggest cost in our own sessions):
- /clear between unrelated tasks; /compact at natural breaks, not mid-task.
- Use Sonnet for routine work and Opus only for hard reasoning (/model).
- Keep CLAUDE.md short (under about 200 lines), prefer CLI tools over MCP servers, and disable MCP servers you do not use.
- Start a fresh chat when the topic changes, instead of continuing a very long one.

## How to check it helped
1. Run /context in a fresh chat before and after, and compare the numbers.
2. Ask Claude to use the Explore agent by name (searching many folders or files in parallel is where it saved money in our tests; worker and reviewer did not), then, if you installed the separate lean-token-usage plugin, run /lean-token-usage:usage to see which models ran.
3. Compare usage over several similar sessions. One measured example (results vary a lot by task) is in benchmark/RESULTS.md in the repo.

## What it cannot do
- It does not change MCP connectors, personal skills in ~/.claude/skills, system tools, or conversation length. Use claude mcp list, the /skills menu, and /clear for those.
- It cannot run /clear, /compact or /model for you. A long single conversation is usually the biggest cost: /clear between tasks and /compact for long ones are the habits that help.
- Plugin changes apply after /reload-plugins or a restart, never mid-session.
- Cheaper models can lower quality on hard reasoning. Switch an agent's model to opus or inherit if needed.

## More
Full guide and FAQ: https://github.com/Abhilashgupta2706/lean-token-setup (docs/GUIDE.md and docs/FAQ.md)
