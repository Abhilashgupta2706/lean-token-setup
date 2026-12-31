# lean-token-setup

![License: MIT](https://img.shields.io/badge/license-MIT-blue) ![Version 0.11.2](https://img.shields.io/badge/version-0.11.2-informational) ![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen) ![Unofficial community project](https://img.shields.io/badge/unofficial-community-lightgrey)

[What it does](#what-it-does) | [What we measured](#what-we-measured) | [Install](#install) | [Docs](#docs) | [Share your results](#share-your-results) | [Contributing](CONTRIBUTING.md) | [Privacy](PRIVACY.md)

## What it does

A small, unofficial community tool for people who use **Claude Code** and want to spend fewer tokens. It is a skill (packaged as a plugin) that sets up a project once:

1. **Audits `CLAUDE.md`.** That file is loaded every session, so size costs you every time. The skill backs up your file, sorts lines into keep / drop / move-to-docs, and only rewrites after you approve. If the file is already short (about 50 lines or fewer) it leaves it alone: in our test it was about 400 tokens, under 1% of the context.
2. **Makes searching cheaper when you delegate.** It writes a project agent named `Explore` (Haiku, `maxTurns` cap). The file uses the exact name of Claude Code's built-in Explore agent, so in this project it replaces the built-in one (a project file does; a plugin-shipped agent does not). When the prompt named Explore, fan-out runs were cheaper in every test (see the results below, one repo per round, small samples). When it did not, Claude never delegated. So name the agent in your requests; no saving is claimed otherwise.
3. **Writes delegation preferences into the project `CLAUDE.md` block (0.10.0, untested).** Read-only work to Haiku agents, edits and their test runs to Sonnet agents, main thread for thinking, short replies. This is a preference, not a measured saving; `worker` agents cost more on small edits in our tests. Delete those lines to opt out.
3a. **Adds an `Editor` agent (0.11.0, untested).** A Sonnet agent for edits, created as `.claude/agents/Editor.md` next to `Explore`; the CLAUDE.md block names it. Cost and quality versus editing in the main thread are not measured; our similar `worker` cost about 30% more with no gain. Opt out: delete the file and the edit line.
3b. **No longer sets by default** the `CLAUDE_CODE_SUBAGENT_MODEL` env var or the `worker` and `reviewer` agents. Two replications showed the env var did not change subagent models; `worker` and `reviewer` cost more with no gain in three tests each. They stay available as optional extras in `templates/optional/`.
4. **Offers a terse rule set** (think first, keep it simple, surgical changes, verify) and a delegation brief template. The rules add a little to every session and their effect on quality was not measured, so they are optional.
5. **Splits rules by area** when the repo has distinct parts (e.g. `frontend/` and `server/`): subfolder `CLAUDE.md` files and path-scoped rules load only when relevant.
6. **Reports other always-on overhead** (plugins, MCP servers, skills) for you to decide on. It never changes them itself.
7. **Prompts a before/after `/context` check** so you can see the change.
8. **Optionally adds a global delegation rule (asks first, edits files outside the project).** After a clear yes it adds a short block to your user-level `~/.claude/CLAUDE.md` (backup first, between marker comments) telling Claude to name the `Explore` agent for read-heavy work and keep design in the main thread. It adds about 150 tokens to every session, is advice the model can ignore, and its effect is **not measured yet**. Undo: delete the text between the markers.

**Second skill: `lean-plugins`** (per-project plugin profile). It lists your installed plugins with their token cost, proposes which to disable for the current project, and applies it with project-local scope so other projects are untouched. You can say "enable X here" or "disable X here" at any time, and it can check for plugin updates (it always asks first). Limits: changes take effect after `/reload-plugins` or a restart (a plugin cannot be hot-loaded mid-session), and background auto-update is a Claude Code setting that you control, not this repo. Run it with `/lean-token-setup:lean-plugins`.

**Help: `/lean-token-setup:help`** prints what every command does and how it helps, plus the installed version of the plugin (0.11.2, read from the plugin's own `plugin.json`; untested). It is marked so its description does not load into context.

**Separate plugin: `lean-token-usage`** adds `/lean-token-usage:usage`, which shows tokens per model (main thread and subagents) for the project's latest session, read from Claude Code's transcripts, with a bar for the share of tokens that ran on other models (measured), split into subagents and main-thread turns after a model switch, plus a one-line hint for very long sessions. It shows what ran, not what was "saved": true savings would need the same work run again without the plugin, which a live session cannot know. If you add `--price-ratio <R>` (your own assumption of how many times pricier the main model is) it also prints a clearly labeled **tentative** upper-bound estimate; in our one test that method said 42% where the measured saving was 30%. It is separate because it contains a script and Anthropic's directory accepts scripts only from Verified organizations. Install: `claude plugin install lean-token-usage@lean-token-tools`. It has been run once end to end on a real session (one project); that run exposed a misleading summary line that 0.1.1 fixes.

Not affiliated with or endorsed by Anthropic. "Claude" and "Claude Code" are trademarks of Anthropic, PBC.

## Docs

- **[docs/GUIDE.md](docs/GUIDE.md)**: step-by-step setup, how to check it worked, what to check, scope, undo. (Not yet updated for the optional global rule; see the plugin README and the skill.)
- **[docs/FAQ.md](docs/FAQ.md)**: common questions and doubts, with honest answers.
- **[benchmark/RESULTS.md](benchmark/RESULTS.md)**: the one real measurement so far, with its limits.
- **[benchmark/](benchmark/README.md)**: protocol and scripts to measure your own savings.
- **[PRIVACY.md](PRIVACY.md)**: what the plugins collect (nothing) and what the skills read and edit locally.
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

Copy files from `templates/`: `CLAUDE.md` into your project root and `agents/Explore.md` into `.claude/agents/`. Optional extras (not recommended, see results): `optional/agents/*.md` and `optional/settings.json`.

## Why the design is "installer skill + tiny files"

A `CLAUDE.md` is always in context. A skill only adds its name and description until you invoke it. So the skill does the one-time work and the files it leaves behind stay small. Claude Code's own plugin inspector reported an earlier version of this plugin at about 56 tokens always-on and about 1.2k tokens when invoked; the help skill about 20 tokens always-on (estimates from the tool, not billing figures; later versions are slightly larger).

## What we measured

One project, one machine, 2 to 3 runs per cell (full table and caveats: [benchmark/RESULTS.md](benchmark/RESULTS.md)):

| What | Result |
|---|---|
| Plain prompt, no subagents | No detectable change. Everything the plugin adds or trims is tiny next to the ~85k tokens of fixed overhead. |
| Trimming three small plugins | No detectable saving (expected about 1%). `CLAUDE.md` was left alone because all instruction files together were 0.7k tokens. |
| Trimming seven large plugins (about 11k always-on tokens in total), prompt "OK", Sonnet | $0.212 to $0.167 per run (about 21%; 5 runs per arm; cost ranges did not overlap, token ranges did). One trivial prompt, one machine. The saving depends on how big your enabled plugins are. |
| Read-only fan-out using the Haiku `explorer` (older agent name) | About 60% cheaper when it was used (2 of 3 runs unprompted, 3 of 3 when named). One side detail was missed that earlier runs caught. A later 60-run test of unprompted small lookups showed no delegation and no cost difference. |
| Opus main + subagent env var | Early test: about 30% cheaper (2 runs per arm). Two later replications (5 runs, then 3 runs on a larger repo with subagent transcripts read): no effect, all subagents ran on Opus ($2.89 vs $3.02; $3.85 vs $3.94). Unproven; the early result is unexplained. |
| Project `Explore` override, prompt names Explore | Cheaper in every run on a fan-out task: with a heavy global setup Sonnet $0.33 vs $1.43 and Opus $0.59 vs $2.64; with a reduced config Sonnet $0.12 vs $0.28 (5 runs per cell, one repo, one machine). Larger repo (20-folder fan-out, Sonnet, 4 runs per cell): $0.65 vs $3.35 when the prompt named Explore (all 20 subagents on Haiku vs on Sonnet). Prompts that did not name an agent: no subagents were used and no consistent difference. |
| `worker` agent on mechanical edits | Cost more in every test: 8 files (Sonnet $0.48 vs $0.33, Opus $0.78 vs $0.64; 4 of 5 passed vs 5 of 5) and 40 files in a larger repo (Sonnet $0.79 vs $0.60; 4 of 4 passed in both arms). No benefit shown. |
| `reviewer` agent on planted bugs | All runs found all planted bugs with or without it (3 bugs, then 8 bugs in a larger repo); it cost more (Sonnet $0.33 vs $0.26 and $0.34 vs $0.26; Opus $2.50 vs $0.55, 3 runs). No benefit shown. |
| The working and token rules in the CLAUDE.md template | No measured difference in bugs found or cost on the review task. |

So in this test the benefit came from **routing subagent work**, not from shrinking the always-on files, and only on tasks that use subagents. Your numbers will differ.

## What is NOT proven

- **No general savings number.** The figures above come from one project and small samples. `benchmark/` has a protocol and scripts so you can measure your own repo; please send a PR with your results.
- **The biggest fixed costs are outside this tool:** system tools (~18k) and MCP tools and instructions (15k to 30k in our sessions), and, for people who keep one long conversation going, the conversation itself: every turn re-reads it. In one real session of ours a single long Opus conversation was about 82% of all prompt tokens and subagents under 1%. No setting here fixes that; `/clear` between tasks and `/compact` for long ones do. `lean-plugins` does not change MCP connectors or personal skills.
- **The global delegation rule is new and unmeasured.** It is advice the model can ignore, it adds about 150 tokens to every session, and splitting work across cheap agents can lower quality or raise total tokens when the parts depend on each other (the rule says not to split those cases).
- **Cheaper models can do worse work.** Haiku/Sonnet subagents are fine for searching and mechanical edits, but switch an agent's `model` to `opus` or `inherit` if it needs real reasoning. In real use the older read-only `explorer` (no `ls`, only Read, Grep and Glob) listed 3 of the repo's top-level folders because Glob results are capped, and the main model had to re-check. Use it for targeted lookups, not inventories of large directories, and verify answers that claim to be complete.
- **The subagent env var has had bug reports** when combined with a subagent's own `model` field, and it does not change the built-in `Explore` agent (stated in Anthropic's docs and confirmed in a 3-run test). Confirm which model ran, for example from `modelUsage` in `claude -p --output-format json`.
- **Rules in `CLAUDE.md` are advice**, and the model may ignore them. `maxTurns` and the model setting are enforced by the tool.
- **Path-scoped rules syntax can change.** The skill tells the model to check the current docs before writing them.
- **`lean-plugins` relevance judgments can be wrong.** It decides from plugin descriptions and project file names, defaults to keep when unsure, and never applies anything without your approval.
- Plugin validation, local install and the project-local `plugin disable` command were tested on Claude Code 2.1.340; the benchmark ran on 2.1.334. Settings and field names change between versions; check the current docs.

## Share your results

This tool improves only if people measure it on real projects, including when it does nothing. Please open a **Benchmark report** issue (a form guides you) or a pull request adding a row to the table in [benchmark/README.md](benchmark/README.md). Include your Claude Code version, main model and repo size, and remove private names, paths and secrets first. Negative and "no change" results are as useful as good ones. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Credits

The four working rules are a short paraphrase in the spirit of the widely shared community `CLAUDE.md` inspired by Andrej Karpathy's public remarks on LLM coding pitfalls (MIT-licensed repo; this project is not affiliated with Karpathy or that repo). Token-saving tactics here (slim `CLAUDE.md`, cheaper subagent models, scoped briefs, splitting rules by area) are common community practice and are described in Anthropic's public Claude Code documentation.

## License

MIT. See `LICENSE`.
