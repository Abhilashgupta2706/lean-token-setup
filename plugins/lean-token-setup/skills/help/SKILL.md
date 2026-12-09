---
name: help
description: Show what every lean-token-setup command does and how it helps.
disable-model-invocation: true
---

Print the text below to the user exactly as written. Do not run any tools and do not add commentary before or after it.

# lean-token-setup: what each command does

**/lean-token-setup:lean-token-setup** (run once per project)
- Audits and slims CLAUDE.md (makes a backup, asks before rewriting).
- Sets subagents to default to Sonnet and adds three small agents with turn caps: a project `Explore` agent on Haiku (it replaces the built-in Explore in this project), plus worker and reviewer (Sonnet).
- Reports other always-on overhead (plugins, MCP servers, skills) without changing it.
- Optional, asks first: adds a short delegation rule to your user-level ~/.claude/CLAUDE.md so every project is told to send read-heavy work to the Explore agent by name and keep design in the main thread. It adds about 150 tokens to every session, is advice the model can ignore, and its effect is not measured yet. Undo by deleting the text between its markers.
- Helps mainly on tasks that use subagents (cheaper models, smaller read-only agents, turn caps). Little change is expected for plain chats without subagents.

**/lean-token-setup:lean-plugins** (once per project, then whenever you like)
- Lists installed plugins with their token cost and proposes keep or disable for THIS project.
- Applies only what you approve, project-local, so other projects keep their plugins. Nothing is uninstalled.
- Say "enable X here" or "disable X here" at any time. It can also check for plugin updates (asks first) and restore everything.
- Helps by loading fewer plugin descriptions and tools each session.

**/lean-token-usage:usage** (separate plugin, install it with: claude plugin install lean-token-usage@lean-token-tools)
- Shows tokens used per model (main thread and subagents) in this project's latest session, from the transcripts.
- Shows what ran, not what was saved, with a bar for the share of tokens that ran on other models (measured), split into subagents and main-thread turns after a model switch.
- Adds a one-line hint when one session was very long.
- Optional: add --price-ratio <R> (your own assumption of how many times pricier the main model is) for a tentative upper-bound estimate. In our one test that method said 42% where the measured saving was 30%.

**/lean-token-setup:help**
- Shows this page.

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
