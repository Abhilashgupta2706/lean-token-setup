# lean-token-setup

A small, unofficial community tool for people who use **Claude Code** and want to spend fewer tokens. It is a skill (packaged as a plugin) that sets up a project once:

1. **Audits and slims `CLAUDE.md`.** That file is loaded every session, so size costs you every time. The skill backs up your file, sorts lines into keep / drop / move-to-docs, and only rewrites after you approve.
2. **Routes subagents to cheaper models.** Sets `CLAUDE_CODE_SUBAGENT_MODEL=sonnet` in project settings.
3. **Adds three worker subagents with turn caps** (`explorer` on Haiku, `worker` and `reviewer` on Sonnet, each with `maxTurns`).
4. **Adds a terse rule set** (think first, keep it simple, surgical changes, verify) and a delegation brief template.
5. **Splits rules by area** when the repo has distinct parts (e.g. `frontend/` and `server/`): subfolder `CLAUDE.md` files and path-scoped rules load only when relevant.
6. **Reports other always-on overhead** (plugins, MCP servers, skills) for you to decide on. It never changes them itself.
7. **Prompts a before/after `/context` check** so you can see the change.

**Second skill: `lean-plugins`** (per-project plugin profile). It lists your installed plugins with their token cost, proposes which to disable for the current project, and applies it with project-local scope so other projects are untouched. You can say "enable X here" or "disable X here" at any time, and it can check for plugin updates (it always asks first). Limits: changes take effect after `/reload-plugins` or a restart (a plugin cannot be hot-loaded mid-session), and background auto-update is a Claude Code setting that you control, not this repo. Run it with `/lean-token-setup:lean-plugins`.

**Help: `/lean-token-setup:help`** prints what every command does and how it helps. It is marked so its description stays out of context; the plugin inspector estimates about 20 tokens always-on for it.

Not affiliated with or endorsed by Anthropic. "Claude" and "Claude Code" are trademarks of Anthropic, PBC.

## Docs

- **[docs/GUIDE.md](docs/GUIDE.md)**: step-by-step setup, how to check it worked, what to check, scope, undo.
- **[docs/FAQ.md](docs/FAQ.md)**: common questions and doubts, with honest answers.
- **[benchmark/](benchmark/README.md)**: protocol and scripts to measure your own savings.
- **[CHANGELOG.md](CHANGELOG.md)**

## Install

**As a plugin**

```
/plugin marketplace add Abhilashgupta2706/lean-token-setup
/plugin install lean-token-setup@lean-token-tools
```

If your editor panel does not support `/plugin`, run the same commands in a terminal without the leading slash, as `claude plugin marketplace add ...` and `claude plugin install ...`.

Then run the skill from your project (the plugin prefix is the plugin name): `/lean-token-setup:lean-token-setup`

**As a plain skill (no plugin)**

Copy `plugins/lean-token-setup/skills/lean-token-setup/` into `~/.claude/skills/` (all projects) or `<project>/.claude/skills/` (one project).

**Manual (no skill at all)**

Copy files from `templates/`: `CLAUDE.md` into your project root, `agents/*.md` into `.claude/agents/`, and merge `settings.json` into `.claude/settings.json`.

## Why the design is "installer skill + tiny files"

A `CLAUDE.md` is always in context. A skill only adds its name and description until you invoke it. So the skill does the one-time work and the files it leaves behind stay small. Claude Code's own plugin inspector reported an earlier version of this plugin at about 56 tokens always-on and about 1.2k tokens when invoked (an estimate from the tool, not a billing figure; later versions are slightly larger).

## What is NOT proven

- **No savings number is claimed.** Nobody has measured it here yet. `benchmark/` has a protocol and scripts so you can measure on your own repo; please send a PR with your results.
- **Cheaper models can do worse work.** Haiku/Sonnet subagents are fine for searching and mechanical edits, but switch an agent's `model` to `opus` or `inherit` if it needs real reasoning.
- **The subagent env var has had bug reports** when combined with a subagent's own `model` field. After setup, check a subagent transcript to confirm which model ran.
- **Rules in `CLAUDE.md` are advice**, and the model may ignore them. `maxTurns` and the model setting are enforced by the tool.
- **Path-scoped rules syntax can change.** The skill tells the model to check the current docs before writing them.
- **`lean-plugins` relevance judgments can be wrong.** It decides from plugin descriptions and project file names, defaults to keep when unsure, and never applies anything without your approval.
- Tested against Claude Code 2.1.340 (plugin validation, local install, and the project-local `plugin disable` command only). Settings and field names change between versions; check the current docs.

## Credits

The four working rules are a short paraphrase in the spirit of the widely shared community `CLAUDE.md` inspired by Andrej Karpathy's public remarks on LLM coding pitfalls (MIT-licensed repo; this project is not affiliated with Karpathy or that repo). Token-saving tactics here (slim `CLAUDE.md`, cheaper subagent models, scoped briefs, splitting rules by area) are common community practice and are described in Anthropic's public Claude Code documentation.

## License

MIT. See `LICENSE`.
