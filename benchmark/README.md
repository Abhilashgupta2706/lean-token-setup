# Benchmark protocol

Goal: measure on YOUR repo whether the setup reduces usage. One published example is in [RESULTS.md](RESULTS.md); it is small and may not match your project.

## Rules that matter (learned the hard way)

1. **Work in a copy** of the repo, not the original. The runs are read-only, but you will also apply the setup to the copy.
2. **Same flags and model in both phases.** `run.sh` fixes the flags: `claude -p --output-format json --permission-mode plan --no-session-persistence`.
3. **Compare token totals across all models**, not the top-level `usage` field and not wall-clock time (both hide subagent work). `summarize.sh` does this from `modelUsage`.
4. **Know your noise.** Run the baseline 3 times first. A difference smaller than the spread between those runs is not a saving. Prompt tokens for a simple task are usually very repeatable; cost is not (cache state).
5. **Group runs by shape.** Models sometimes pick different subagents or take a different number of turns on identical prompts. Averaging two shapes together gives a number nobody will see.
6. **Test the main model you actually use.** The subagent-model setting only matters when your main model is more expensive than the model it routes to (for example Opus main, Sonnet subagents). Run an Opus phase if that is your setup, and expect it to cost roughly $1.5 per subagent-heavy run.
7. **Beware memory and hook plugins.** A plugin that records or injects notes changes later runs. Note it in your results, or disable it in the copy for both phases.
8. Read a few answers from both phases. Cheaper is not better if the work got worse.

## Steps

1. Make a copy of the repo and `cd` into it.
2. **Baseline:** `bash /path/to/benchmark/run.sh baseline 3 sonnet` (add a second phase with `opus` if relevant).
3. Apply the setup in the copy (run the skills), reload, start a new chat.
4. **After:** `bash /path/to/benchmark/run.sh lean 3 sonnet` (same count and model).
5. Compare: `bash summarize.sh baseline` and `bash summarize.sh lean`. Needs `jq`.
6. To check the model routing, look at the models listed per run in the summary: with the setting working and an Opus main model, a Sonnet entry should appear for subagent tasks.

`tasks.txt` is read-only on purpose (plan mode blocks edits). Lines starting with `#` are skipped; lines starting with `[after-only]` run only in non-baseline phases because they use the agents the setup creates. Edit the tasks to match your own work.

`summarize.sh` was checked against real result files from the published run (it reproduces the token totals reported there). `run.sh` was tested only with a stand-in `claude` command; the published numbers came from an equivalent runner with the same flags, not from this script. Check the first output file before trusting a long batch.

## Your results

Easiest: open a **Benchmark report** issue on GitHub (a form asks for the fields below). Or send a pull request adding a row. Remove private names, paths and secrets first; "no change" results are welcome.

| Date | Claude Code version | Repo size | Main model | Baseline prompt tokens | After prompt tokens | Spread in baseline | Quality notes |
|------|---------------------|-----------|------------|------------------------|---------------------|--------------------|---------------|
