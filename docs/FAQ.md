# FAQ

Answers to the questions people actually ask. Where something is unverified, it says so.

**Does this apply to every folder automatically?**
No. The plugin is installed per machine, but the skills configure only the project you run them in. Run them once per project. A new folder gets nothing until you do.

**Where should `CLAUDE.md` live: root or `.claude/`?**
Either. Claude Code's docs say a project `CLAUDE.md` can be `./CLAUDE.md` or `./.claude/CLAUDE.md`. We recommend the root as the common convention. Use one, not both: the docs do not say what happens with both, and two files invite contradictory instructions.

**`/plugin` says "isn't available in this environment" in my editor.**
Some editor panels do not support `/plugin`. Run the same commands in a terminal without the slash: `claude plugin marketplace add ...`, `claude plugin install ...`.

**Can plugins enable themselves automatically when needed?**
No. A plugin cannot be hot-loaded in a running session; changes take effect after `/reload-plugins` or a restart, and the docs describe no hook that changes which plugins load. `lean-plugins` can suggest enabling a disabled plugin and apply it when you approve.

**Can it keep my plugins updated automatically?**
Not by itself. Auto-update is a Claude Code setting you control (off by default for third-party marketplaces). `lean-plugins` has an update check that asks before every update, because an update runs new code from the plugin author.

**Is `lean-plugins` global or per project?**
Per project. It uses `--scope local`, which writes `.claude/settings.local.json` in that project. Other projects keep their plugins.

**Does it remove or uninstall anything?**
No. It only disables plugins locally and can re-enable them. It never edits user-wide or managed settings and never touches `lean-token-setup` itself.

**Does this actually save tokens?**
It depends on what you do. In one measured project (details and limits in `benchmark/RESULTS.md`): no detectable change on a plain prompt, none from trimming three small plugins (about 21% lower from trimming seven large ones on a trivial prompt), much lower cost on fan-out tasks when the prompt named the `Explore` agent and the override was present (Sonnet $0.33 vs $1.43, Opus $0.59 vs $2.64 on one task), and no effect from the env var in two later replications. `worker`, `reviewer` and the template rules showed no benefit in small tests. Small samples, one project. Measure your own with `benchmark/`.

**My `CLAUDE.md` is already small. Is there any point?**
For that part, no, and the skill now leaves a short file (about 50 lines or fewer) alone. In the tested project the memory files were 0.7k tokens, and MCP tools and skills were far larger. The value there came from subagent routing, not from the file.

**Why are MCP connectors not handled?**
They are separate from plugins and are configured differently depending on where they were added. The skills report them but do not change them. Use `claude mcp list` and `claude mcp get <name>`, and remove or disable servers you do not need for the project. Check the current docs for the exact steps for your setup.

**Why did trimming plugins barely change anything?**
Because the plugins we disabled cost about 1k tokens against roughly 80k of fixed overhead, and the skills row in `/context` did not move. Plugin trimming matters mostly when you have many large plugins you never use. MCP connectors, which are bigger, are outside this tool.

**Does it help a normal chat without subagents?**
Little. A plain prompt measured the same before and after within noise. The savings we saw were on tasks that spawn subagents.

**Can it show how many tokens the plugin saved, live?**
Not honestly. "Saved" means the difference from the same work run without the plugin, which a live session can't know. Repricing the cheaper-model tokens at the main model's rate overshot in our test (42% estimated, 30% measured). What it can show is what ran: `/lean-token-usage:usage` (a separate plugin, because it contains a script) prints tokens per model for the latest session, subagents included, with a bar for the share on other models. If you pass `--price-ratio <R>` (your own assumption) it adds a clearly labeled tentative upper-bound estimate; treat that as a rough guide, not a result. It reads Claude Code's transcript files (model names and token counts only, never message text) and was tested on synthetic transcripts in the observed format, not yet end to end inside Claude Code.

**Why do I have to name the `Explore` agent?**
In an earlier test of the older `explorer` agent it was used in 2 of 3 unprompted runs and 3 of 3 when named. In a later test of the `Explore` override (60 runs on a public repo, prompts that named no agent, Sonnet and Opus) no run delegated to any subagent, with or without the override. So the override can only save money when Claude actually delegates; naming it in your request is how you make that happen. The delegation template and `CLAUDE.md` template say to name it.

**What does `/lean-token-setup:help` do?**
Prints what each command does and how to check it, and (0.11.2 and later) the installed version of `lean-token-setup`, read from the plugin's own `plugin.json` rather than hardcoded. If it cannot read the file it says the version is unknown; use `claude plugin list` then. This reading path is untested. Because it now reads one file, its description is still not loaded into context but running it uses one small tool call. It is marked so its description does not load into context (the plugin inspector estimated about 20 tokens always-on for it).

**Will cheaper subagent models make results worse?**
Possibly, for work that needs real reasoning (hard debugging, architecture). Haiku and Sonnet suit searching and mechanical edits. Switch an agent's `model` to `opus` or `inherit` if quality drops. The older read-only `explorer` had no `ls` (only Read, Grep, Glob), and in one real run it listed only 3 of a repo's top-level folders because Glob output is capped; the `Explore` agent now includes Bash for that. Use it for targeted lookups, and check any answer that claims to be a complete listing.

**Is the subagent model setting reliable?**
Not proven. In an early test with an Opus main model it worked (general subagents ran on Sonnet instead of Opus, 2 runs each), but a later replication with 5 runs per arm showed only Opus running and no cost difference, for reasons we do not know. It does nothing if your main model is already Sonnet, agents with their own `model` are unaffected, and the built-in `Explore` agent was not shown to follow it. There are also public bug reports about it interacting with a subagent's own `model` field, so verify which model ran (for example from `modelUsage` in `claude -p --output-format json`). `CLAUDE_CODE_SUBAGENT_MODEL_FORCE` overrides per-agent choices and is not set by this repo.

**Are context tokens the same as my bill or usage limit?**
No. Fixed context that repeats each turn is often cached and cheaper. Use `/context` to compare configurations, not to compute a bill.

**What should I do if I find credentials in tracked files?**
Rotate them first. Then move the new values to environment variables (kept in an ignored file) and stop tracking the old file. Moving them without rotating leaves the old secret in git history. Never paste secret values into a chat.

**Can I use this commercially or fork it?**
It is MIT-licensed; keep the license notice. This project is unofficial and not affiliated with Anthropic. "Claude" and "Claude Code" are Anthropic trademarks: do not use them in your own product or project name or logo, and do not suggest endorsement. Saying in plain text that something works with Claude Code is fine. This is not legal advice.

**How do I report a problem or share results?**
Open an issue (there are forms for a bug report and for a benchmark report) or a pull request. Benchmark results with your Claude Code version, main model and repo size are especially welcome, including results where nothing changed. Remove private names, paths and secrets first (see `benchmark/README.md` and `CONTRIBUTING.md`).

**How do I see which version I have?**
Run `/lean-token-setup:help` (0.11.2 and later) or `claude plugin list` in a terminal. The README version badge shows the latest released version, not yours.

**What is the `Editor` agent and why is it capital?**
Setup (0.11.0 and later) writes `.claude/agents/Editor.md`, a Sonnet agent for bounded edits that the CLAUDE.md block names. It is untested and not a measured saving: our similar `worker` cost about 30% more. Claude Code only requires a unique agent name; the capital E (0.11.1) is for consistency with `Explore`, which must be capital because it overrides the built-in agent. To opt out, delete the file and the edit line in the block. From 0.11.0 with `editor.md`, `/lean-token-setup:update` offers the rename.

**How do I update the plugin?**
Run `/lean-token-setup:update` (or, in any terminal, `claude plugin marketplace update lean-token-tools` and `claude plugin update lean-token-setup@lean-token-tools`), then `/reload-plugins`. An update runs new code from the author, so read the CHANGELOG first. The skill also offers to remove files that version 0.8.0 created and later versions no longer need.
