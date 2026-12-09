# Benchmark protocol

Goal: measure whether the setup actually reduces usage on YOUR repo. No result is
claimed in this repository until someone has run this and published numbers.

1. Pick a repo you know. Commit or stash everything so each run starts clean.
2. **Baseline:** without this plugin's changes, run `bash run.sh baseline 3`.
3. `git checkout .` (and delete files created by the runs) so the repo is identical.
4. Apply the setup (run the skill, or copy `../templates/`), restart Claude Code.
5. **Lean:** run `bash run.sh lean 3`.
6. Compare `bash summarize.sh baseline` and `bash summarize.sh lean`.
7. Also read a few outputs from both: cheaper is not better if the work got worse.

Notes: same model for the main session in both runs; same tasks; same machine.
Subscription plans may not report dollar cost the same way as API usage, so
compare token counts too. Edit `tasks.txt` to match your own work. The scripts
need `claude` on your PATH and `jq` for summaries, and were not run end-to-end by
the author yet, so check the first output line before trusting the numbers.

Results table (fill in and send a PR):

| Date | Claude Code version | Repo size | Baseline tokens | Lean tokens | Quality notes |
|------|---------------------|-----------|-----------------|-------------|---------------|
