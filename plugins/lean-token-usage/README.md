# lean-token-usage (plugin)

Unofficial community plugin for Claude Code. One command, `/lean-token-usage:usage`, prints tokens used per model (main thread and subagents) for your project's latest session, read from Claude Code's local transcripts. It shows what ran, with a measured bar for the share of tokens on other models. It does not compute savings or cost. An optional `--price-ratio <R>` flag (your own assumption) adds a clearly labeled tentative estimate that overshot in our one test (42% estimated vs 30% measured).

It runs one small Node script on your machine. The script reads only model names and token counts, prints no message text and makes no network requests. It is a separate plugin from lean-token-setup because Anthropic's plugin directory accepts scripts only from Verified organizations.

```
claude plugin marketplace add Abhilashgupta2706/lean-token-setup
claude plugin install lean-token-usage@lean-token-tools
```

Needs Node.js. Not yet tested end to end inside Claude Code; tested on synthetic transcripts in the observed format. Details: https://github.com/Abhilashgupta2706/lean-token-setup

Not affiliated with or endorsed by Anthropic. MIT licensed.
