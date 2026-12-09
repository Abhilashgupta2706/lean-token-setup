# lean-token-setup (plugin)

Unofficial community plugin for Claude Code that helps cut token use. It adds four commands:

- `/lean-token-setup:lean-token-setup` audits `CLAUDE.md`, routes subagents to cheaper models and adds three small subagents with turn caps (`explorer`, `worker`, `reviewer`).
- `/lean-token-setup:lean-plugins` lists installed plugins with their token cost and disables the ones you approve for the current project only.
- `/lean-token-setup:usage` shows tokens per model (main thread and subagents) for the latest session.
- `/lean-token-setup:help` explains every command.

Install and measured results (one project, small samples, with limits) are in the main repository: https://github.com/Abhilashgupta2706/lean-token-setup

```
claude plugin marketplace add Abhilashgupta2706/lean-token-setup
claude plugin install lean-token-setup@lean-token-tools
```

Not affiliated with or endorsed by Anthropic. MIT licensed.
