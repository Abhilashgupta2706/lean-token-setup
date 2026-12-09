# Contributing

This is a small, unofficial community project. Useful contributions, in order of value:

1. **Benchmark reports.** Measure the setup on your own project and open a "Benchmark report" issue (or add a row to `benchmark/README.md`). "No change" and negative results are as useful as good ones. Follow `benchmark/README.md`: work in a copy, same flags before and after, compare token totals across all models, and note the spread between your baseline runs.
2. **Bug reports and unclear docs.** Use the bug report form.
3. **Pull requests.** Keep them small and say what you tested.

## Ground rules

- **Evidence over claims.** Do not add a savings number, a quality claim or a "works on version X" statement without saying how it was measured. If something is unverified, say so in the text.
- **No private information.** Remove company and repo names, paths, tokens and secrets from anything you post. Never paste secrets.
- **Keep always-on cost small.** Anything that loads every session (skill descriptions, `CLAUDE.md` templates) costs every user tokens on every turn.
- **Scripts:** `bash -n` and `node --check` must pass, and tell us how you tested.
- Be kind and assume good faith.

## License

By contributing you agree that your contribution is licensed under the MIT License of this repository.
