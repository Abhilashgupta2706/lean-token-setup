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
Unproven. No savings figure is claimed. Measure with `/context` before and after, a few similar sessions of `/cost` or usage, or the `benchmark/` scripts (not yet run end to end by the author).

**My `CLAUDE.md` is already small. Is there any point?**
The `CLAUDE.md` part then saves little. Check `/context`: in one tested project the memory files were about 0.2% of the window, and MCP tools and skills were far larger. In that case the plugin trimming and MCP review matter more.

**Why are MCP connectors not handled?**
They are separate from plugins and are configured differently depending on where they were added. The skills report them but do not change them. Use `claude mcp list` and `claude mcp get <name>`, and remove or disable servers you do not need for the project. Check the current docs for the exact steps for your setup.

**Will cheaper subagent models make results worse?**
Possibly, for work that needs real reasoning (hard debugging, architecture). Haiku and Sonnet suit searching and mechanical edits. Switch an agent's `model` to `opus` or `inherit` if quality drops.

**Is the subagent model setting reliable?**
There are public bug reports about `CLAUDE_CODE_SUBAGENT_MODEL` interacting with a subagent's own `model` field. Verify from a subagent transcript which model ran. `CLAUDE_CODE_SUBAGENT_MODEL_FORCE` overrides per-agent choices and is not set by this repo.

**Are context tokens the same as my bill or usage limit?**
No. Fixed context that repeats each turn is often cached and cheaper. Use `/context` to compare configurations, not to compute a bill.

**What should I do if I find credentials in tracked files?**
Rotate them first. Then move the new values to environment variables (kept in an ignored file) and stop tracking the old file. Moving them without rotating leaves the old secret in git history. Never paste secret values into a chat.

**Can I use this commercially or fork it?**
It is MIT-licensed; keep the license notice. This project is unofficial and not affiliated with Anthropic. "Claude" and "Claude Code" are Anthropic trademarks: do not use them in your own product or project name or logo, and do not suggest endorsement. Saying in plain text that something works with Claude Code is fine. This is not legal advice.

**How do I report a problem or share results?**
Open an issue or a pull request. Benchmark results with your Claude Code version and repo size are especially welcome (see `benchmark/README.md`).
