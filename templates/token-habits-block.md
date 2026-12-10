<!-- lean-token-setup:project:start -->
## Token habits (lean-token-setup)
- Normal work: stay on Sonnet at the default effort. Measured: an Opus main thread cost 1.7 to 2.6 times as much for the same results. Switch with /model opus only for hard design or reasoning.
- Reading or searching many files or folders: use the Explore agent by name, one per folder, in parallel. Measured: this was the one big saving (for example USD 0.65 vs USD 3.35 on 20 folders).
- Small edits, reviews and quick questions: do them in the main thread, no subagents (worker and reviewer agents cost more in our tests).
- Effort: low showed no clear saving in our tests. Avoid max and xhigh for routine work (Anthropic's advice that max can overthink; we did not measure xhigh).
- Between unrelated tasks use /clear; on long ones use /compact (Anthropic's advice, not measured by us).
<!-- lean-token-setup:project:end -->
