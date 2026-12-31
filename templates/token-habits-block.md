<!-- lean-token-setup:project:start -->
## Token habits (lean-token-setup)
- Main thread: keep it for thinking, on the model you selected. Sonnet at the default effort is enough for routine work (measured: an Opus main thread cost 1.7 to 2.6 times as much for the same results); use /model opus for hard design or reasoning.
- Reading or searching many files or folders: use the Explore agent by name, one per folder, in parallel. Measured: this was the one big saving (for example USD 0.65 vs USD 3.35 on 20 folders).
- Delegation (your preference, not a measured saving): read-only work (reading or searching files and code, fetching web pages, inspecting a database or logs) goes to Haiku agents: the Explore agent for files and code, an agent with model haiku for the rest. Use several agents in parallel when the work splits.
- Any edit or other change, and its test run, goes to the `Editor` agent (Sonnet), named in the prompt, with exact files and a check command. The main thread only thinks, plans and decides; it verifies the result (git diff, re-run the check) and does not edit files or run long checks.
- Each agent returns a short report (paths, line numbers, result), never raw output. Keep the main chat small.
- Replies: short by default, one-line progress notes, no recap of steps. Write a long answer only when the task needs one.
- Effort: low showed no clear saving in our tests. Avoid max and xhigh for routine work (Anthropic's advice that max can overthink; we did not measure xhigh).
- Between unrelated tasks use /clear; on long ones use /compact (Anthropic's advice, not measured by us).
<!-- lean-token-setup:project:end -->
