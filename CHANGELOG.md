# Changelog

## 0.11.2 (lean-token-setup)
- `/lean-token-setup:help` now shows the installed plugin version. It reads `${CLAUDE_PLUGIN_ROOT}/.claude-plugin/plugin.json` with the Read tool (the skill now allows `Read`) instead of hardcoding a number, and prints "unknown" with a `claude plugin list` hint if it cannot read it. Untested on a real install: `${CLAUDE_PLUGIN_ROOT}` substitution in skills is documented by Anthropic but we have not run it.
- Docs refreshed: README badge (was 0.8.1), help text names `Editor`, GUIDE has "which version do I have", FAQ has entries for the version check and the `Editor` agent.

## 0.11.1 (lean-token-setup)
- The agent from 0.11.0 is renamed `Editor` (file `.claude/agents/Editor.md`, `name: Editor`) so it matches `Explore` in the agents folder. The CLAUDE.md block, templates, setup, update, help and docs use the new name. Claude Code's docs only require a unique name (examples are lowercase-with-hyphens, and the file name need not match), so this is consistency, not a requirement; `Explore` must stay capital because it overrides the built-in agent of that name.
- Already on 0.11.0 with `editor.md`: `/lean-token-setup:update` (Part 3) offers to rename the file and its `name:` line, shows a difference first if you edited it, and never creates a second copy (Windows file names ignore case). Setup skips if any-case `editor.md` exists. If you do nothing, the block names `Editor` while your agent is still `editor`, so delegation by name may miss it. The rename and the case-insensitive check are untested. The agent itself is still untested.

## 0.11.0 (lean-token-setup)
- Setup (new Step 4a) now also creates a project agent `.claude/agents/editor.md` (Sonnet, tools Read/Edit/Write/Grep/Glob/Bash, 25 turn cap, asks for raw check output, stops on an ambiguous brief), next to the Haiku `Explore` agent. It is never overwritten if it exists. Copy: `templates/agents/editor.md`. The CLAUDE.md block's edit line now names `editor` and tells the main thread to verify with `git diff` and a re-run of the check; the update skill offers to create the file if the block names it.
- UNTESTED, and not a saving claim. Our nearly identical `worker` agent on Sonnet cost about 30% more than editing in the main thread (8 and 40 file edits, rounds 4 and 5, `benchmark/RESULTS.md`) with no gain in correctness, and Claude delegated only when an agent was named. `editor` is added because the owner prefers edits on Sonnet. A small council review (three Haiku reviewers) raised: cost may rise, the CLAUDE.md rule may be ignored, Bash plus Write can change any file and an agent can report a check it did not run. Mitigations in this version: named agent, exact-files brief, raw check output, main-thread verification. Not done: restricting Bash, or measuring `editor`.
- Opt out: delete `.claude/agents/editor.md` and the edit line in the block. `worker` stays an optional extra (measured: more cost, no gain).

## 0.10.0 (lean-token-setup)
- The token-habits block written to the project `CLAUDE.md` now carries the owner's delegation preference: read-only work (files, code, web pages, databases, logs) goes to Haiku agents (Explore, or an agent with model haiku), every edit and its test run goes to Sonnet agents, the main thread only thinks and decides, agents return short reports, and replies stay short unless the task needs a long one. The old "small edits in the main thread" line is removed.
- This is a stated preference, not a measured saving, and parts of it run against our data: worker agents cost about 30% more on small edits (rounds 4 and 5), a named Explore saved the most (round 5), and routing rules gave no saving when added to CLAUDE.md (round 7). Haiku web fetching and database reading, and Sonnet edit agents with a Haiku reader in one session, were not tested. The block labels these lines as preference, so users can delete them between the markers.
- Re-running setup or update replaces the block between the markers with this version. Untested: how often Claude actually follows the new lines.

## 0.9.0 (lean-token-setup)
- Setup (Step 1b) and update (Part 3) now manage a short token-habits block in the project `CLAUDE.md`, between `lean-token-setup:project:start/end` markers. No CLAUDE.md: it is created. One exists: you choose add the block at the top (default), overwrite with a `.bak`, or skip. Re-runs replace only the marked block. The home-directory warning applies.
- The block holds only measured guidance, each line marked measured or Anthropic's advice: stay on Sonnet at default effort (Opus main cost 1.7 to 2.6 times as much in our tests), name the Explore agent for many-file reading, keep small edits in the main thread, no clear saving from low effort and avoid max or xhigh for routine work (not measured by us), /clear and /compact. There is deliberately no "Opus as the brain" or worker rule: in our tests Opus main cost more, worker cost about 30% more, and routing rules gave no saving.
- Fixed in testing: Claude Code replaces `$0`, `$1`... in a skill with the words typed after the command, which turned `$0.65 vs $3.35` into `Test:.65 vs Step.35` in a created CLAUDE.md; amounts in skills are now written `USD 0.65`. The update skill carries its own copy of the block (it could not read the other skill's file under `--plugin-dir`), and a skipped choice no longer leaves a `.bak`.
- Round 9 and 10 results (CC 2.1.341, one Windows machine, n=4 per cell): the Opus advisor attached but Sonnet never called it (0 of 8 runs); `--effort low` vs the default (medium) showed no clear saving on easy tasks and one low-effort multi-file run failed (permission issue). Untested: the block's own effect, xhigh, harder tasks.

## 0.8.3 (lean-token-setup)
- Fix: `/lean-token-setup:update` now compares installed and latest versions first and says "Already up to date" instead of offering the update commands when nothing is behind (found in real use; the comparison itself is untested). 0.8.2 also gained a warning when run from the home directory (untested).

## 0.8.2 (lean-token-setup)
- New skill `/lean-token-setup:update`: refreshes the marketplace, shows installed versions, updates only what the user approves, and offers to remove 0.8.0 leftovers (worker, reviewer, the env var, the global `explorer` rule and file), asking before each item. Added to `help`, the README and the docs.
- Results of three more rounds (Claude Code 2.1.341, one Windows machine, small n; tables in `benchmark/RESULTS.md`): (6) with no agent named in the prompt, the override alone delegated 0 of 8 runs; adding a CLAUDE.md rule naming Explore delegated 5 of 8, but delegating cost more on short lookups ($0.31-0.34 vs about $0.23); a prompt hook delegated 1 of 8. (7) Three-turn sessions on large files: the rule made no cost difference (Sonnet $0.384 vs $0.393; Opus $0.702 vs $0.708, 3 runs). (8) Nested subagents (Opus, then a Sonnet lead, then 12 Haiku Explore) work by default and cost $0.62, the same as Opus using Explore directly ($0.64); in one run the lead's table was wrong for 10 of 12 files. Longer briefs made no difference. Decision: no always-on delegation rule and no layered design in the default setup.

## 0.8.1 (lean-token-setup)
- Corrected a claim: `CLAUDE_CODE_SUBAGENT_MODEL` does NOT change the built-in `Explore` agent (Anthropic's Subagents docs say so; a 3-run test on Claude Code 2.1.334 agreed).
- Step 4 now writes a project agent named `Explore` (Haiku, `omitClaudeMd: true`, tools Read/Grep/Glob/Bash) instead of `explorer`, because only a project or user agent with that exact name overrides the built-in one. In the same test a plugin-shipped `Explore` did not override it. A project `explorer.md` from an older version is left alone.
- Step 2d no longer creates `~/.claude/agents/explorer.md` (a user-level override was not tested). The global rule now names `Explore`.
- Measured, not a saving claim: when the prompt named Explore, Haiku ran and 3 runs cost about 30% less than the built-in (cause not established). In 60 runs where the prompt named no agent (Sonnet and Opus, public express repo, one Windows machine, 5 runs per cell), nothing was delegated and costs were equal within the spread. The override can only save money when Claude delegates.
- The default setup no longer sets `CLAUDE_CODE_SUBAGENT_MODEL` (no effect in two replications) and no longer creates `worker` or `reviewer` (more cost, no gain in three tests each). They are optional extras (Steps 3 and 4b; copies under `templates/optional/`). The CLAUDE.md template no longer mentions `worker`.
- Measured later (5 runs per cell unless noted, Claude Code 2.1.334, public express repo, one Windows machine; details in README and `benchmark/RESULTS.md`): with the prompt naming Explore, the override was cheaper in every run (heavy global setup: Sonnet $0.33 vs $1.43, Opus $0.59 vs $2.64; reduced config: Sonnet $0.12 vs $0.28). Unprompted prompts: no difference. The env var showed no effect on a replication (earlier 30% claim now marked unproven). `worker` and `reviewer` cost more with no benefit in small tests. The CLAUDE.md template rules showed no measured difference. Trimming seven large plugins cut a trivial prompt's cost about 21%. Nothing was removed; claims were corrected and the "what to use when" guidance was added to `docs/GUIDE.md`.
- The `help` skill now has a "What to use when" section (what we measured, and what is only Anthropic's advice).
- Larger-repo round (date-fns, 38 runs, Sonnet unless noted): 20-folder fan-out naming Explore $0.65 (override, 20 Haiku subagents) vs $3.35 (baseline, 20 Sonnet subagents), 4 runs per cell; unprompted: no subagents used, costs bimodal in the baseline ($0.24 or $2.7) with no consistent difference. 40-file edit: worker $0.79 vs $0.60, all correct. 8-bug review: reviewer $0.34 vs $0.26, all 8 found either way. Env var on Opus (3 runs per arm): all 12 subagents per run stayed on Opus.
- Correction: an earlier benchmark note said trimming plugins was undetectable (about 1%); that was three small plugins. `lean-token-usage` totals were checked against raw transcripts and matched.
- Not yet tested: the global rule, the CLAUDE.md rewrite, large real tasks, user-level override, other OSes.

## 0.1.2 (lean-token-usage)
- The `usage` skill now tells Claude to print the script's complete output unchanged inside one code block and nothing else. In real use Claude had paraphrased the report into bullets and dropped a line. The script itself is unchanged.

## 0.8.0 (lean-token-setup) and 0.1.1 (lean-token-usage)
- `lean-token-setup`: new optional Step 2d. After a clear yes, it adds a short delegation rule to the user-level `~/.claude/CLAUDE.md` (backup first, between marker comments so it can be replaced or removed) and creates `~/.claude/agents/explorer.md` if missing. The rule sends read-heavy work to the `explorer`, keeps design and decisions in the main thread, tells Claude not to split interdependent work, and asks it to mention `/clear` or `/compact` once when a long task ends. It adds about 150 tokens to every session, is advice the model may ignore, and its effect is not measured yet. The report now also tells users that long single conversations are usually the largest cost.
- `lean-token-usage` 0.1.1: the "other models" line is now broken down into subagents and main-thread turns after a model switch (the first real run showed the single number could be mistaken for subagent routing). Adds a one-line hint for a long single session (30+ main messages averaging 150,000+ prompt tokens; a rule of thumb, not a measurement). This was the first end-to-end run on a real session; it found the main and subagent transcripts.
- Docs: help text, plugin READMEs, PRIVACY.md and SECURITY.md describe the global step. `docs/GUIDE.md` and `docs/FAQ.md` have not been updated for it yet.

## 0.7.2 (lean-token-setup)
- Plugin README: added four example prompts with what Claude does for each. No behavior change.

## 0.7.1 (lean-token-setup)
- Added `PRIVACY.md` (collects nothing; what the skills read and edit locally) and `supportUrl`, `documentationUrl`, `privacyPolicyUrl` in `plugin.json` for the directory listing. Plugin README now states plainly that it contains only skills and what they do to project files. No behavior change.

## 0.7.0
- Moved `/lean-token-setup:usage` into a separate plugin, `lean-token-usage` (command `/lean-token-usage:usage`, version 0.1.0). The directory refuses plugins that contain scripts unless the publisher is a Verified organization, and the usage report needs one. `lean-token-setup` itself now contains only skills, so it can be submitted to the directory. Existing users of the usage command: `claude plugin install lean-token-usage@lean-token-tools`.
- Help text, README, guide and FAQ updated to match.

## 0.6.0
- Added `/lean-token-setup:usage`: a read-only report of tokens per model (main thread and subagents) for the project's latest session, read from Claude Code's session and subagent transcripts. It reports what ran, not savings: a live "tokens saved" figure would need the same work run without the plugin, and a repricing estimate overshot the measured saving in our test (42% vs 30%). Not tested end to end inside Claude Code yet; the script was tested on synthetic transcripts in the format observed on a real install.
- `usage` prints a bar for the share of tokens that ran on other models (measured). An opt-in `--price-ratio <R>` flag adds a clearly labeled tentative upper-bound estimate; it is never shown by default and is documented as overshooting in our test.
- Community files: `CONTRIBUTING.md`, `SECURITY.md`, issue forms for bug reports and benchmark reports, a pull request template; README badges, navigation and a "Share your results" section.
- Docs: added the `explorer` limit seen in real use (no `ls`; Glob results are capped, so it can return a partial folder list; check answers that claim to be complete).

## 0.5.0
- First real measurement, published in `benchmark/RESULTS.md` with its limits (one project, 2 to 3 runs per cell).
- Skill: skips the `CLAUDE.md` rewrite when the file is already short (about 50 lines or fewer); the working and token rules are now offered as optional because their cost is known and their benefit is not.
- Skill: delegation briefs and the template name the `explorer` agent explicitly (it was used reliably only when named). Step 3 now documents what was measured for `CLAUDE_CODE_SUBAGENT_MODEL` and what was not.
- Benchmark scripts rewritten: per-run files, read-only tasks, pinned flags, token totals from `modelUsage` across all models (the top-level `usage` field hides subagents), per-task spread. `summarize.sh` was checked against real result files.
- Docs, help text and FAQ: removed "nothing is measured" wording and the unsupported expectations; added what the measurement did and did not show.

## 0.4.0
- Added `/lean-token-setup:help`: a static page explaining every command and how it helps. Uses `disable-model-invocation`, so its description does not load into context.

## 0.3.1
- Fix: `lean-plugins` now uses the exact plugin id shown by `claude plugin list`, including any suffix such as `@synced`. A bare name fails for plugins synced from a claude.ai account (found in real use).

## 0.3.0
- Added `lean-plugins` skill: per-project plugin profile with token costs, "enable/disable X here" (project-local), update check that asks first, restore.

## 0.2.0
- Added split-by-area guidance (subfolder `CLAUDE.md`, path-scoped rules), an always-on overhead report, and a before/after `/context` check.

## 0.1.0
- Initial release: audit and slim `CLAUDE.md`, subagent model routing, three worker agents with turn caps, delegation brief template, benchmark protocol.
