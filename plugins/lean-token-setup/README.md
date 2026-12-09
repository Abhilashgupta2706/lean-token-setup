# lean-token-setup (plugin)

Unofficial community plugin for Claude Code that helps cut token use. It adds three commands:

- `/lean-token-setup:lean-token-setup` audits `CLAUDE.md`, routes subagents to cheaper models and adds three small subagents with turn caps (`explorer`, `worker`, `reviewer`).
- `/lean-token-setup:lean-plugins` lists installed plugins with their token cost and disables the ones you approve for the current project only.
- `/lean-token-setup:help` explains every command.

A per-model usage report is available as a separate plugin, `lean-token-usage` (it contains a script, which Anthropic's directory accepts only from Verified organizations).

Install and measured results (one project, small samples, with limits) are in the main repository: https://github.com/Abhilashgupta2706/lean-token-setup

```
claude plugin marketplace add Abhilashgupta2706/lean-token-setup
claude plugin install lean-token-setup@lean-token-tools
```

Not affiliated with or endorsed by Anthropic. MIT licensed.
