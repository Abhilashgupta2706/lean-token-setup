# Security

This project is a set of Claude Code skills, small scripts and templates. The skills instruct an AI assistant to read and edit files in your project and to run commands such as `claude plugin disable`; the scripts read local files. It is provided as-is, without warranty (see `LICENSE`).

## Reporting a vulnerability

Please use GitHub's private vulnerability reporting for this repository (Security tab, "Report a vulnerability") if it is enabled. If it is not, open an issue that describes the problem **without** exploit details or secrets, and ask for a private channel.

## Design limits worth knowing

- The setup skill is written to back up files it changes and to wait for your approval before rewriting `CLAUDE.md` (it is an AI instruction, so check what it proposes before saying yes).
- The setup skill's optional global step edits files outside your project (`~/.claude/CLAUDE.md` only; it no longer creates a user-level agent file, though 0.8.0 could have created `~/.claude/agents/explorer.md`). It is written to ask first and back up first. It adds instructions that affect every project, so read the block before you agree.
- `lean-plugins` only applies project-local changes you approve, and never uninstalls anything.
- The `lean-token-usage` plugin's script reads only model names and token counts from your local Claude Code transcripts and prints no message text. It makes no network requests.
- Review any plugin or skill before installing it: updating a third-party plugin runs new code from its author.
