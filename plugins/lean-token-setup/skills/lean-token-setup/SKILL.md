---
name: lean-token-setup
description: One-time setup that audits and slims CLAUDE.md, routes Claude Code subagents to cheaper models with turn caps, and adds terse coding rules, to cut token use. Run at the start of a project.
---

# Lean Token Setup

Run once per project (safe to re-run; it is idempotent). Goal: spend fewer tokens by (1) keeping always-loaded context small, (2) sending mechanical work to cheaper models, (3) stopping runaway loops, (4) avoiding rewrites and guessing.

Key fact: CLAUDE.md is loaded on EVERY session and costs tokens every time. A skill loads only its name and description until invoked. So this skill is the installer; the files it writes must stay tiny.

## Step 0: Baseline (ask the user)
Slash commands are run by the user, not by you. Ask them to run `/context` in a fresh session and tell you the numbers for CLAUDE.md, MCP tools, skills and plugins. Ask again after the setup and compare. Do not invent numbers.

## Step 1: Audit (never wipe)
1. Find: `./CLAUDE.md`, `./.claude/CLAUDE.md`, `~/.claude/CLAUDE.md`, `./.claude/settings.json`, `./.claude/agents/`.
2. Report each file's line count and rough token estimate (chars / 4).
3. Copy any file you will change to `<name>.bak` first.
4. Classify each CLAUDE.md line: KEEP (project facts: stack, commands, paths, conventions), DROP (duplicates, stale notes, long prose, generic advice, changelogs, anything derivable by reading the repo), MOVE (long reference docs go to `docs/*.md`, mentioned in one line, read only when needed).
5. Show the user the KEEP/DROP/MOVE summary and wait for a yes before rewriting.

## Step 2: Rewrite CLAUDE.md (target: under 60 lines)
- Project facts (kept from the audit): stack, run/test/build commands, key paths.
- Working rules, exactly these, terse:
  1. Think first: state assumptions and trade-offs; ask if the request is ambiguous. Do not guess.
  2. Simple first: minimum code that solves the stated problem. No extra abstractions, options or files.
  3. Surgical changes: touch only what the task needs. Do not reformat or refactor unrelated code.
  4. Verify: define a check (test or command) and loop until it passes. Report what was actually run.
- Token rules:
  - Do not re-read files already in context. Use Grep/Glob before opening whole files.
  - Delegate searching, reading and mechanical edits to subagents; keep planning and judgment in the main thread.
  - Keep replies short; no recap of steps.

## Step 2b: Split by area (only if the repo has distinct areas, e.g. frontend/ and server/)
- Move area-specific rules into `<area>/CLAUDE.md`: it loads on demand when Claude works in that folder, not at launch.
- Or put them in `.claude/rules/<topic>.md` with a `paths` frontmatter field (globs) so they load only for matching files. Check the current Claude Code docs for the exact frontmatter syntax before writing these.
- `@file` imports organize a long file but do NOT reduce its token cost.
- Long multi-step procedures belong in a skill; long reference text belongs in `docs/*.md` with a one-line pointer.
- Personal preferences go in `CLAUDE.local.md` (add it to `.gitignore`).
- Keep one project CLAUDE.md location (root or `.claude/`), not both.

## Step 2c: Other always-on overhead (report only)
List installed plugins, MCP servers and skills visible in the project and user config. Each adds descriptions or tool schemas to every session. Tell the user which look large or unused and let THEM decide what to disable. Do not remove or change them yourself.

## Step 3: Subagent model routing
Merge into `./.claude/settings.json` (do not overwrite existing keys):
```json
{ "env": { "CLAUDE_CODE_SUBAGENT_MODEL": "sonnet" } }
```
This is the default for subagents that do not set their own model. Do NOT set `CLAUDE_CODE_SUBAGENT_MODEL_FORCE` unless the user asks, because it overrides per-agent choices. The main session model is separate (the user can use Opus for planning via /model). Tell the user to verify after restart by checking a subagent transcript: there are public bug reports about this variable interacting with a subagent's `model` field, so do not assume it works.

## Step 4: Create worker subagents in `.claude/agents/` (skip any that already exist)
Frontmatter field names are camelCase and unrecognized fields are silently ignored, so match exactly.

`explorer.md`
```
---
name: explorer
description: Read-only search and file reading. Use for finding code, summarizing files, locating usages.
tools: Read, Grep, Glob
model: haiku
maxTurns: 12
---
Find what the brief asks. Return file paths, line numbers and a short summary. Do not edit. Stop when you have the answer.
```

`worker.md`
```
---
name: worker
description: Mechanical implementation from a clear brief: edits, renames, boilerplate, running tests.
model: sonnet
maxTurns: 25
---
Do exactly what the brief says, nothing more. Run the stated check. If blocked or the brief is ambiguous, stop and report instead of guessing.
```

`reviewer.md`
```
---
name: reviewer
description: Reviews a diff or file for bugs and risks. Use after changes, before finishing.
tools: Read, Grep, Glob, Bash
model: sonnet
maxTurns: 15
---
Review only the stated scope. List concrete bugs and risks with file:line. No style nitpicks.
```
Tell the user: if a subagent does real reasoning (hard debugging, architecture), switch its `model` to `opus` or `inherit`; cheaper models can lower quality there.

## Step 5: Brief template (when delegating)
Every brief contains: Goal (one sentence), Read (exact files or dirs), Do (numbered, minimal), Check (command that proves done), Stop when (condition). Never paste the whole conversation; every subagent starts with zero context.

## Step 6: Report
Output: files changed, before/after CLAUDE.md size, any area files or rules created, the settings key added, agents created, the overhead report from Step 2c, and how to measure savings (compare `/context` before and after, and `/cost` or usage across a few comparable sessions). Do not claim a savings percentage; it has not been measured.

## Do not
- Delete the user's CLAUDE.md content without a backup and approval.
- Make CLAUDE.md longer than before.
- Install third-party plugins or repos without the user verifying the source.
