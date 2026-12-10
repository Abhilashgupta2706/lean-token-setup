# Measured results: one project, one machine

This is the only measurement published so far. It is a single multi-app repository (Angular, Ionic, Node and React app folders), one machine, one Claude Code version (2.1.334), 2 to 3 runs per cell. Treat it as an example of how to measure, not as a promise of your savings.

## How it was run

- Work was done in a **copy** of the repo, never the original.
- Every run: `claude -p "<task>" --model <sonnet|opus> --output-format json --permission-mode plan --no-session-persistence`, started from the copy, runs one after another. The same flags were used before and after.
- "Before" = the copy as it was. "After" = the same copy after running `lean-token-setup` and `lean-plugins` (details below).
- "Prompt tokens" = input + cache read + cache creation, summed over **all models** in `modelUsage`. The top-level `usage` field covers only the main thread and hides subagent work.
- Cost is taken from the JSON. It moves with cache state (about 15% between identical runs), so compare token totals first. A difference smaller than the spread between baseline runs is not reported as a saving.

## What the setup changed in this project

- `CLAUDE.md` was **not** rewritten. The project file was about 400 tokens (about 0.5% of the fixed prefix), so there was nothing to gain, and the rewrite would have made it longer.
- Added `.claude/settings.json` with `CLAUDE_CODE_SUBAGENT_MODEL=sonnet` and the three agents (`explorer` on Haiku, `worker` and `reviewer` on Sonnet).
- Disabled three plugins unrelated to the project, locally. Their always-on cost was about 1.0k tokens, out of about 12.2k for all enabled plugins (figures from `claude plugin details`).

## Fixed overhead (what every prompt pays)

A prompt that just says "OK" sent about **85,000 prompt tokens** before any work. In the baseline that number was repeatable to within 1 token across three runs.

`/context` in a fresh session (rows in thousands of tokens; MCP tools were 7.3k in one session and 22.4k in another with the same setup, for a reason we did not find, so snapshots from different sessions are not comparable to each other):

| Row | Tokens |
|---|---|
| System prompt + system tools | about 22k (fixed) |
| MCP tools + MCP server instructions | about 15k to 30k |
| Skills | about 9.9k (did not change after disabling three plugins) |
| Custom agents | 0.4k (our `worker` agent: 41 tokens) |
| Memory files (all `CLAUDE.md`) | 0.7k |
| Messages in a brand-new chat | about 17k (startup content; likely hooks and reminders, not verified) |

## Results

| Test | Main model | Before | After | Reading |
|---|---|---|---|---|
| 1. Prompt "OK" | Sonnet | $0.224 | $0.212 | No saving shown. After runs varied (80.7k to 87.5k prompt tokens on one-turn runs, one two-turn run at 167k) where the baseline did not. |
| 3. Describe folder structure | Sonnet | $0.253 | $0.255 | No change. After runs took 3 turns instead of 2. |
| 4. Read-only subagent fan-out | Sonnet | $0.71 (3 runs, built-in `Explore` agents) | $0.28 in 2 runs, $0.75 in 1 run | 2 of 3 runs used our Haiku `explorer` and cost about 60% less. The third used the built-in agent and cost the same as before. The blended average (-38%) should not be quoted. |
| 5. Same fan-out | Opus | $1.54 | $1.48 | Inside the baseline spread: no saving. |
| 6. Same fan-out, naming the `explorer` | Opus | n/a | $0.67 ($0.58 to $0.75) | Haiku ran the explorer work in 3 of 3 runs. Different prompt, so it shows what is possible, not a before/after. |
| 7. Forced `general-purpose` subagents, env var set vs unset | Opus | unset: $1.68, $1.38 | set: $1.17, $0.98 | With the variable set, Sonnet did about 393k of about 566k prompt tokens; unset, Opus did everything. About 30% cheaper on average. 2 runs per arm; the ranges do not overlap. |

## What this does and does not show

Supported (weakly, small samples):
- A read-only Haiku `explorer` agent made a read-only fan-out task about 60% cheaper, when it was used. The model chose it in 2 of 3 unprompted runs and 3 of 3 when it was named, so name it in your briefs.
- `CLAUDE_CODE_SUBAGENT_MODEL=sonnet` moved `general-purpose` subagents from Opus to Sonnet when the main model was Opus (test 7 with a control arm). On a subagent-heavy task that was about 30% cheaper.

Not shown:
- Any saving from trimming three plugins (expected about 1%, below what these runs can detect). Slimming `CLAUDE.md` was not tried: the file was already tiny.
- Any saving on tasks without subagents. Test 1 (no subagents) did not change.
- The env var has no effect when the main model is already Sonnet (test 4 baseline, where subagents inherit Sonnet).
- Effects of the terse working rules, the turn caps, or `lean-plugins` on answer quality. Not tested.
- Behavior of the built-in `Explore` agent with the variable set: not established (test 5 recorded no subagents after the setup).

## Quality and confounds

- All answers gave the same versions and dependency counts before and after (15 subagent-test runs checked).
- One side detail (a pinned Node version in a file the question did not ask about) was reported by 3 of 3 baseline Opus runs and by none of the 6 later Opus runs. The cause is unknown; it may reflect the narrower `explorer` brief. Cheaper does not always mean equally thorough.
- A memory plugin that injects saved notes at session start was enabled. The baseline runs wrote to it and the later runs read from it, so the two phases were not perfectly isolated. Some answers cited an "earlier note".
- `subagent_stats` in the JSON reported 0 subagents in several runs where subagents clearly ran, and `duration_ms` excluded background subagent time. Do not rely on either; use `modelUsage` and token totals.
- That the Haiku usage came from our `explorer` agent is inferred from the model usage and the agent's own `model: haiku`; transcripts were not kept, so the agent type was not confirmed directly.
- Opus runs of the fan-out task cost about $1.5 each, against about $0.22 for the "OK" prompt on Sonnet.

## Reproduce it on your project

See `README.md` in this folder. Send a pull request with your own numbers, your Claude Code version and your repo size.

## Later rounds (Claude Code 2.1.334, public express v5.3.0 at a pinned release, one Windows machine)

Method: `claude -p --output-format json`, plan mode (acceptEdits plus `--allowedTools Edit Write` for edit tasks), alternating arms, 5 runs per cell unless noted, correctness scored by script against ground truth computed before the runs. The user's heavy global setup (plugins, hooks, skills) loaded in every run except block A. Cost is the CLI's `total_cost_usd`; for `--continue` sessions the CLI numbers are cumulative per session.

| Test | Result |
|---|---|
| Unprompted small lookups, Sonnet and Opus (60 runs per arm) | No subagent delegation in either arm; costs equal within spread; answers equally correct. |
| 8-folder fan-out, prompt names Explore, heavy global setup | Override: Sonnet $0.334 (0.285-0.383), Opus $0.590 (0.555-0.657). Baseline: Sonnet $1.428 (1.333-1.570), Opus $2.640 (2.591-2.689). 8 of 8 counts correct in all runs. |
| Same, prompt does not name an agent | No difference (Sonnet $0.286 vs $0.302; Opus bimodal in both arms). |
| Same as the named case, reduced config (`--setting-sources project,local --strict-mcp-config --disable-slash-commands`), Sonnet | Override $0.122 (0.113-0.146), baseline $0.278 (0.202-0.554); token volume similar. Whether the global CLAUDE.md still loaded was not verified. |
| Env var `CLAUDE_CODE_SUBAGENT_MODEL=sonnet`, Opus main, forced general-purpose subagents | Only Opus ran in all 10 runs; $3.018 vs $2.887. Contradicts the earlier 2-run result. |
| `worker` on an 8-file edit | Sonnet $0.479 vs $0.328 (4 of 5 passed vs 5 of 5); Opus $0.782 vs $0.643 (5 of 5 both). |
| `reviewer` on 3 planted bugs | 3 of 3 found in every run; Sonnet $0.331 vs $0.262; Opus $2.500 vs $0.551 (3 runs). |
| CLAUDE.md template rules on the review task | 3 of 3 found in every run; $0.252 vs $0.262. |
| Disabling 7 large plugins (about 11k always-on tokens), prompt "OK", Sonnet | $0.167 vs $0.212; cost ranges did not overlap, prompt-token ranges did. |
| `lean-token-usage` report script | Per-model totals matched the raw transcripts and the CLI exactly (needs de-duplication by message id). Subagent transcripts not exercised. |

Not tested: the global rule, the CLAUDE.md rewrite, large real tasks, other operating systems, quality beyond the scripted checks. `subagent_stats.spawned` in the JSON disagreed with `modelUsage` in several runs; trust `modelUsage`.

### Larger repo round (date-fns v4.4.0, function folders under `pkgs/core/src/`; 38 runs, Claude Code 2.1.334, one Windows machine, global setup loaded)

Subagent counts and models come from the persisted transcripts, not from `subagent_stats`.

| Test | Arm | Cost (mean, min-max) | Result |
|---|---|---|---|
| 20-folder fan-out, names Explore, Sonnet, 4 runs per cell | baseline | $3.354 (2.691-3.620) | 20/20 correct; 20 subagents on Sonnet in 3 of 4 runs |
| | override | $0.654 (0.418-0.737) | 20/20 correct; 20 Haiku subagents in 4 of 4 runs |
| Same, unprompted | baseline | $1.497 (0.242-2.822) | 0 subagents; two runs cost about $2.7, two about $0.25 (cause unknown) |
| | override | $0.265 (0.244-0.291) | 0 subagents |
| 40-file edit, Sonnet, 4 runs per arm | no agent | $0.595 (0.548-0.620) | 40/40 files correct |
| | worker | $0.788 (0.748-0.834) | 40/40 files correct |
| 8 planted bugs, Sonnet, 4 runs per arm | no agent | $0.256 | 8/8 found |
| | reviewer | $0.338 | 8/8 found |
| Env var, Opus main, 12 forced subagents, 3 runs per arm | none | $3.848 | all 12 subagents on Opus |
| | env var sonnet | $3.944 | all 12 subagents on Opus |

Limits: one repo, one machine, small n; every folder had a test file so that part of the fan-out answer had no discriminating power; the unprompted baseline's two expensive runs are unexplained (the transcript check found no subagents in them).

### Rounds 6 to 8 (Claude Code 2.1.341, one Windows machine, global setup loaded; small n)

| Test | Arm | Result |
|---|---|---|
| Round 6: small count tasks, no agent named, Sonnet, 4 runs per cell | override only | delegated 0 of 8; about $0.22-0.24 |
| | override + CLAUDE.md rule naming Explore | delegated 5 of 8; delegating runs cost $0.31-0.34 |
| | override + UserPromptSubmit hook, same text | delegated 1 of 8 |
| Round 7: express, 10 largest files, 3-turn `--continue` sessions (cumulative cost after turn 3) | override only vs override + rule, Sonnet 5 runs per arm | $0.384 vs $0.393; the rule made Sonnet use more subagents (4.4 vs about 1) |
| | same, Opus 3 runs per arm | $0.702 vs $0.708; override only delegated in 6 of 8 sessions unprompted |
| Round 8: date-fns, 12-file fan-out | Opus main, nested lead on Sonnet, 12 Explore on Haiku | $0.616 |
| | Opus main, Explore directly | $0.638 / $0.650 |
| | short vs detailed briefs to Explore | Sonnet $0.356 vs $0.337; Opus $0.638 vs $0.650 |

All answers were correct except one nested run where the lead's table was wrong for 10 of 12 files and the main agent re-checked it. Each Explore agent costs about 40-50k tokens regardless of brief. A Sonnet main thread with Haiku Explore cost about $0.34 against about $0.64 for an Opus main thread, so the main thread's model was the largest lever here. Limits: one machine, small n, short tasks; Opus and multi-turn cells have 3 runs; CLI cost for `--continue` sessions is cumulative per session.

### Rounds 9 and 10 (Claude Code 2.1.341, date-fns v4.4.0, one Windows machine, reduced config; n=4 per cell)

| Test | Arm | Cost (mean) | Correct |
|---|---|---|---|
| Advisor, 8-bug fix | Sonnet alone | $0.174 | 4/4 |
| | Sonnet + `--advisor opus` | $0.223 | 4/4; advisor called 0 of 4 |
| Advisor, multi-file `roundingMethod` | Sonnet alone | $0.574 | 4/4 |
| | + advisor | $0.578 | 4/4; advisor called 0 of 4 |
| Effort, 8-bug fix | Sonnet default (medium) / low / Opus default | $0.172 / $0.173 / $0.441 | 4/4 each |
| Effort, multi-file | Sonnet default / low | $0.526 / $0.386 | 4/4 / 3/4 (one low run failed on a denied script) |
| Effort, 20-folder fan-out naming Explore | Sonnet default / low / Opus default | $0.236 / $0.230 / $0.409 | 4/4 each; 20 Haiku subagents per run |

The advisor was attached in every advisor run (one smoke test that told Sonnet to consult it made 1 call). Limits: easy tasks at ceiling, no test runner (behaviour checkers), Sonnet 5.5 and Opus 5.5 only, your own default effort (xhigh) not tested.
