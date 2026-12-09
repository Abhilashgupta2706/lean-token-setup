# Privacy statement

Applies to the `lean-token-setup` and `lean-token-usage` plugins in this repository. Unofficial community project; not affiliated with or endorsed by Anthropic.

## What the plugins collect

Nothing. The maintainer receives no data from your use of these plugins. They have no accounts, analytics, telemetry or tracking, and they make no network requests of their own.

## What the plugins do on your machine

- `lean-token-setup` is made of skills (written instructions for Claude). It contains no scripts, hooks or MCP servers. When you run a command, the instructions tell Claude to read files in your project (for example `CLAUDE.md` and `.claude/` settings), to propose changes, and, only after you approve, to edit those files or run `claude plugin` commands. Edits are backed up first where the skill says so.
- `lean-token-usage` contains one read-only script. It reads Claude Code's local session transcripts on your computer and prints model names and token counts. It writes nothing and makes no network requests.

## Data handled by Claude Code itself

When Claude reads your files while following these skills, that content is processed by Claude Code and Anthropic under your own Claude Code account and Anthropic's terms and privacy policy. That is how Claude Code works for any task and is outside this repository's control.

## Reports you choose to post

Benchmark reports and issues you open on GitHub are public and are governed by GitHub's terms. Remove project names, paths and secrets before posting.

## Questions

Open an issue at https://github.com/Abhilashgupta2706/lean-token-setup/issues. For security problems, see `SECURITY.md`.

Last updated: 2026-12-09
