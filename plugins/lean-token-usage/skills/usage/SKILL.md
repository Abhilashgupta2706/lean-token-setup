---
name: usage
description: Show tokens used per model (main thread and subagents) for this project's latest session.
disable-model-invocation: true
---

Show the user which models actually ran in this project's latest session, subagents included. This is a read-only report of what ran. It is not a savings figure.

1. Find `usage-report.js`. It sits next to this SKILL.md, in this skill's base directory (shown at the top of this skill's prompt). If you cannot tell the path, search for `**/skills/usage/usage-report.js` under the user's `~/.claude/plugins` folder.
2. From the user's project folder, run: `node "<path to usage-report.js>"`. Pass through any options the user typed (`--all` for every session of this project, `--session <id-prefix>`, `--json`, `--price-ratio <R>`). Only pass `--price-ratio` if the user gives you the number; never invent a price ratio yourself. It is the user's own assumption (main-model price per token divided by the other model's) and adds a clearly labeled tentative estimate.
3. Put the script's complete output, unchanged, inside one code block. Include every line, including the Notes and any Hint. Do not summarize it, reword it, drop lines, turn it into bullets or add a table. After the code block write nothing, unless the user asked a question. Do not add a savings estimate, a cost figure or a percentage of your own. If the user asks how much was saved, say the measured part of this report cannot show that (it would need the same work run again without the plugin), that the opt-in estimate is only a tentative upper bound, and point to benchmark/RESULTS.md in the GitHub repo (https://github.com/Abhilashgupta2706/lean-token-setup).
4. If node is missing or the script says no transcripts were found, say so in one line.
