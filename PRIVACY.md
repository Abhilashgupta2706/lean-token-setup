# Privacy statement

Applies to the `lean-token-setup` and `lean-token-usage` plugins in this repository. Unofficial community project; not affiliated with or endorsed by Anthropic.

## What the plugins collect

Nothing. The maintainer receives no data from your use of these plugins. They have no accounts, analytics, telemetry or tracking, and they make no network requests of their own.

## What the plugins do on your machine

- `lean-token-setup` is made of skills (written instructions for Claude). It contains no scripts, hooks or MCP servers. When you run a command, the instructions tell Claude to read files in your project (for example `CLAUDE.md` and `.claude/` settings), to propose changes, and, only after you approve, to edit those files or run `claude plugin` commands. Edits are backed up first where the skill says so.
- The setup skill also offers an optional global step. Only if you say yes, it edits your user-level `~/.claude/CLAUDE.md` (a backup `~/.claude/CLAUDE.md.bak` is made first) by adding a short block between marked comment lines. It changes nothing else outside your project (version 0.8.0 could also create `~/.claude/agents/explorer.md`; that file can be deleted). You can undo it by deleting the text between the markers.
- `lean-token-usage` contains one read-only script. It reads Claude Code's local session transcripts on your computer and prints model names and token counts. It writes nothing and makes no network requests.

## Data handled by Claude Code itself

When Claude reads your files while following these skills, that content is processed by Claude Code and Anthropic under your own Claude Code account and Anthropic's terms and privacy policy. That is how Claude Code works for any task and is outside this repository's control.

## Reports you choose to post

Benchmark reports and issues you open on GitHub are public and are governed by GitHub's terms. Remove project names, paths and secrets before posting.

## Questions

Open an issue at https://github.com/Abhilashgupta2706/lean-token-setup/issues. For security problems, see `SECURITY.md`.

Last updated: 2026-12-09
