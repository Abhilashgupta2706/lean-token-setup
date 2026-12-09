# lean-token-setup (plugin)

Unofficial community plugin for Claude Code that helps cut token use. It adds three commands:

- `/lean-token-setup:lean-token-setup` audits `CLAUDE.md`, routes subagents to cheaper models and adds three small subagents with turn caps (`explorer`, `worker`, `reviewer`).
- `/lean-token-setup:lean-plugins` lists installed plugins with their token cost and disables the ones you approve for the current project only.
- `/lean-token-setup:help` explains every command.

The plugin contains only skills: no scripts, hooks or MCP servers. The skills tell Claude to read and, after your approval, edit files in your project and run `claude plugin` commands. It collects no data; see [PRIVACY.md](https://github.com/Abhilashgupta2706/lean-token-setup/blob/main/PRIVACY.md).

## Example prompts

1. Run `/lean-token-setup:lean-token-setup`, then reply "Show me the keep, drop and move list for CLAUDE.md first; do not rewrite anything until I say yes." Claude backs up the file and waits for your approval.
2. Run `/lean-token-setup:lean-plugins`. Claude lists your installed plugins with their token cost and proposes which to disable for this project only. Then say "disable <plugin> here" for one you approve, or "enable <plugin> here" to undo it.
3. After setup, ask "Use the explorer agent to find where the login handler is defined." The `explorer` agent searches on a cheaper model and returns file paths and a short summary.
4. Run `/lean-token-setup:help` to print what every command does and what it cannot do.

Changes to plugins take effect after `/reload-plugins` or a restart.

A per-model usage report is available as a separate plugin, `lean-token-usage`, from the same marketplace.

Install and measured results (one project, small samples, with limits) are in the main repository: https://github.com/Abhilashgupta2706/lean-token-setup

```
claude plugin marketplace add Abhilashgupta2706/lean-token-setup
claude plugin install lean-token-setup@lean-token-tools
```

Not affiliated with or endorsed by Anthropic. MIT licensed.
