# lean-token-setup (plugin)

Unofficial community plugin for Claude Code that helps cut token use. It adds four commands:

- `/lean-token-setup:lean-token-setup` audits `CLAUDE.md`, adds a project `Explore` agent on Haiku with a turn cap (it replaces the built-in Explore in that project). It also adds an untested Sonnet `Editor` agent (never overwritten). The env var, `worker` and `reviewer` are optional extras, off by default. Optionally, and only after you say yes, it also adds a short delegation rule to your user-level `~/.claude/CLAUDE.md` telling Claude to name the `Explore` agent for read-heavy work.
- `/lean-token-setup:update` updates the plugins (asks first) and offers to remove leftovers from version 0.8.0, one item at a time.
- `/lean-token-setup:lean-plugins` lists installed plugins with their token cost and disables the ones you approve for the current project only.
- `/lean-token-setup:help` explains every command and shows the installed plugin version (untested).

The plugin contains only skills: no scripts, hooks or MCP servers. The skills tell Claude to read and, after your approval, edit files in your project (and, for the optional global rule, in `~/.claude/`) and run `claude plugin` commands. It collects no data; see [PRIVACY.md](https://github.com/Abhilashgupta2706/lean-token-setup/blob/main/PRIVACY.md).

The global rule adds about 150 tokens to every session, is advice the model may ignore, and its effect has not been measured yet. It tells Claude not to split design or interdependent work. To undo it, delete the text between its two marker comments (version 0.8.0 could also create `~/.claude/agents/explorer.md`; that file can be deleted).

## Example prompts

1. Run `/lean-token-setup:lean-token-setup`, then reply "Show me the keep, drop and move list for CLAUDE.md first; do not rewrite anything until I say yes." Claude backs up the file and waits for your approval.
2. Run `/lean-token-setup:lean-plugins`. Claude lists your installed plugins with their token cost and proposes which to disable for this project only. Then say "disable <plugin> here" for one you approve, or "enable <plugin> here" to undo it.
3. After setup, ask "Use the Explore agent to find where the login handler is defined." In this project `Explore` runs on Haiku and returns file paths and a short summary. Claude did not delegate unless the prompt named an agent in our tests, so name it.
4. Run `/lean-token-setup:help` to print what every command does and what it cannot do.

Changes to plugins take effect after `/reload-plugins` or a restart.

A per-model usage report is available as a separate plugin, `lean-token-usage`, from the same marketplace.

Install and measured results (one project, small samples, with limits) are in the main repository: https://github.com/Abhilashgupta2706/lean-token-setup

```
claude plugin marketplace add Abhilashgupta2706/lean-token-setup
claude plugin install lean-token-setup@lean-token-tools
```

Not affiliated with or endorsed by Anthropic. MIT licensed.

## Update from a terminal
```
claude plugin marketplace update lean-token-tools
claude plugin list
claude plugin update lean-token-setup@lean-token-tools
claude plugin update lean-token-usage@lean-token-tools
```
These are plain arguments, so they are identical in PowerShell, cmd, bash and zsh. Run them in a normal terminal, then restart Claude Code (or `/reload-plugins` inside a session). In scripts without a terminal add `--yes` to `claude plugin update`. `claude plugin update` takes `--scope user|project|local` if the plugin is installed in more than one scope (default: auto-detect). Checked against `claude plugin --help` on Claude Code 2.1.341, and run in Windows PowerShell 5.1 (lean-token-setup 0.8.0 to 0.8.1; not run in cmd, bash or zsh).
