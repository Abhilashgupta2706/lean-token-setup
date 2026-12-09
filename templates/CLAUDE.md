# Project facts
- Stack: <fill in>
- Run / test / build: <fill in>
- Key paths: <fill in>

# Working rules
1. Think first: state assumptions and trade-offs; ask when ambiguous. Do not guess.
2. Simple first: minimum code that solves the stated problem. No extra abstractions or files.
3. Surgical changes: touch only what the task needs. Do not refactor unrelated code.
4. Verify: define a check and loop until it passes. Report what was actually run.

# Token rules
- Do not re-read files already in context. Grep/Glob before opening whole files.
- Use the `explorer` agent (by name) for read-only searching and reading, `worker` for mechanical edits; keep judgment in the main thread.
- Keep replies short; no recap of steps.
