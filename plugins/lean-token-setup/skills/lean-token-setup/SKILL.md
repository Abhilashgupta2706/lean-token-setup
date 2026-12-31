---
name: lean-token-setup
description: One-time setup that audits and slims CLAUDE.md, routes Claude Code subagents to cheaper models with turn caps, and adds terse coding rules, to cut token use. Run at the start of a project.
---

# Lean Token Setup

Run once per project (safe to re-run; it is idempotent). Goal: spend fewer tokens by (1) keeping always-loaded context small, (2) sending mechanical work to cheaper models, (3) stopping runaway loops, (4) avoiding rewrites and guessing.

Key fact: CLAUDE.md is loaded on EVERY session and costs tokens every time. A skill loads only its name and description until invoked. So this skill is the installer; the files it writes must stay tiny.

## Step -1: Home-directory check (do this first)
If the current working directory is the user's home directory (`~`, `C:\Users\<name>`), or `./.claude` resolves to the same folder as `~/.claude`, every "project" write below becomes a GLOBAL write (agents, settings, CLAUDE.md would apply to all projects, and a user-level `Explore` override is untested). Tell the user this plainly and ask whether to stop (recommended: run it from a real project folder) or continue knowing it is global. Do nothing until they answer.

## Step 0: Baseline (ask the user)
Slash commands are run by the user, not by you. Ask them to run `/context` in a fresh session and tell you the numbers for CLAUDE.md, MCP tools, skills and plugins. Ask again after the setup and compare. Do not invent numbers.

## Step 1: Audit (never wipe)
1. Find: `./CLAUDE.md`, `./.claude/CLAUDE.md`, `~/.claude/CLAUDE.md`, `./.claude/settings.json`, `./.claude/agents/`.
2. Report each file's line count and rough token estimate (chars / 4).
3. Copy any file you will change to `<name>.bak` first.
4. Classify each CLAUDE.md line: KEEP (project facts: stack, commands, paths, conventions), DROP (duplicates, stale notes, long prose, generic advice, changelogs, anything derivable by reading the repo), MOVE (long reference docs go to `docs/*.md`, mentioned in one line, read only when needed).
5. Show the user the KEEP/DROP/MOVE summary and wait for a yes before rewriting.

## Step 1b: The project CLAUDE.md token-habits block (always offer this)
Write money amounts in this block as `USD 0.65`, never with a dollar sign directly before a digit: Claude Code treats a dollar sign plus a number in a skill as a placeholder for the words typed after the command, which corrupted the text in testing.
CLAUDE.md is the file Claude reads every session, so the plugin puts its short guidance there. The block below is under 16 lines. Most lines say measured or Anthropic's advice; the delegation and short-reply lines are the owner's stated preference and are labeled as not a measured saving (our tests found worker agents (the same idea as `Editor`) cost more on small edits and no routing rule saved money, so say that plainly to the user). Respect Step -1 first (home directory).
1. Look for `./CLAUDE.md` and `./.claude/CLAUDE.md` (use whichever exists; if both exist, ask which one).
2. If the file already contains `<!-- lean-token-setup:project:start -->`: replace only the text between the start and end markers with the current block, and tell the user (a re-run updates the block and nothing else).
3. If no CLAUDE.md exists: create `./CLAUDE.md` containing the block, then a `# Project facts` heading with the stack, run/test/build commands and key paths ONLY if you can read them from the repo (package.json, README, Makefile); never invent them, and mark unknown lines `<fill in>`. Tell the user what you created.
4. If a CLAUDE.md exists without our markers, ask the user to choose ONE (make the `<name>.bak` copy only when they pick (a) or (b), never for (c); do nothing until they answer): (a) add the block at the TOP of the existing file, leaving every other line unchanged (recommended); (b) overwrite the file with the block plus project facts you can read from the repo (the old content stays in the .bak); (c) skip and leave it alone. 
5. Say plainly: the block adds about 350 tokens to every session; it is advice the model may follow or ignore, and its effect as a whole has not been measured. To remove it, delete the lines between the markers.
```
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
```

## Step 2: Slim the rest of CLAUDE.md (optional, after Step 1b)
**Gate: if the existing CLAUDE.md is already short (about 50 lines or fewer), do NOT rewrite it.** In measured use a small file was under 1% of the fixed context, and a rewrite that adds the blocks below makes it longer. Report its size, offer to add only project facts that are missing, and offer the working rules and token rules below as optional: they add roughly 150 tokens to every session, and their effect on answer quality was not measured. Skip the rest of this step unless the user says yes.

- Project facts (kept from the audit): stack, run/test/build commands, key paths.
- Working rules, exactly these, terse:
  1. Think first: state assumptions and trade-offs; ask if the request is ambiguous. Do not guess.
  2. Simple first: minimum code that solves the stated problem. No extra abstractions, options or files.
  3. Surgical changes: touch only what the task needs. Do not reformat or refactor unrelated code.
  4. Verify: define a check (test or command) and loop until it passes. Report what was actually run.
- Token rules:
  - Do not re-read files already in context. Use Grep/Glob before opening whole files.
  - Delegate read-only searching and reading to the `Explore` agent by name (in our tests nothing was delegated unless the prompt named an agent); keep planning and judgment in the main thread.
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

## Step 2d: Global delegation rule (optional, all projects; ask first)
This step edits files OUTSIDE the project, in `~/.claude/`. Offer it once, say that plainly, and do it only after a clear yes. Skip it if the user declines or if the block below is already present and unchanged.

1. If `~/.claude/CLAUDE.md` exists, copy it to `~/.claude/CLAUDE.md.bak` first. Create the file if it does not exist.
2. If the file already contains the line `<!-- lean-token-setup:start -->`, replace only the text between the start and end markers. Otherwise append this block. Never change any other line:
```
<!-- lean-token-setup:start -->
## Delegation (lean-token-setup)
- Send read-heavy work (searching, reading many files, listing usages, summarizing) to the `Explore` agent by name. Keep design, decisions and final edits in the main thread.
- Do not split work whose parts depend on each other (design, refactors across shared code); one thread keeps it consistent.
- Use one agent per independent read task; do not spawn more than needed.
- When a task is finished and the conversation is long, say once, in one line, that /clear or /compact would lower cost. Do not repeat it.
<!-- lean-token-setup:end -->
```
3. Do NOT create any agent file in `~/.claude/agents/`. A user-level `Explore` override was not tested (a project-level one was; a plugin-shipped one did not override the built-in). Projects set up with Step 4 get the cheap `Explore`; elsewhere the name refers to the built-in `Explore`, which runs on the main model.
4. Tell the user exactly what you changed. Say that the block adds roughly 150 tokens to every session in every project, that it is advice the model may ignore (in 60 unprompted runs on a public repo no run delegated at all, with or without the override), that its effect has not been measured yet, and that it does not split creative or interdependent work on purpose. To undo: delete the text between the markers. If an earlier version of this plugin created `~/.claude/agents/explorer.md`, that file can be deleted too. Suggest measuring with `/lean-token-usage:usage` on similar tasks with and without it.

## Step 3: Subagent model env var (OPTIONAL, off by default; do not add it unless the user asks)
Two replications (Opus main, 5 runs then 3 runs per arm, the second reading each subagent's model from transcripts) showed this variable did NOT change which model subagents ran on, so it is no longer part of the default setup. If the user still wants it, merge into `./.claude/settings.json` (do not overwrite existing keys):
```json
{ "env": { "CLAUDE_CODE_SUBAGENT_MODEL": "sonnet" } }
```
This is the default for subagents that do not set their own model. An early test (Claude Code 2.1.334, Opus main, 2 runs per arm) saw three `general-purpose` subagents move to Sonnet (about 30% cheaper); two later replications saw no effect, and the early result is unexplained. Say this plainly and recommend skipping it. It does nothing when the main model is already Sonnet, and agents that set their own `model` (like `worker`) are unaffected. It does NOT change the built-in `Explore` agent: this is stated in Anthropic's Subagents docs and was confirmed in a test (Claude Code 2.1.334, 3 runs, no Haiku or other model change). That is why Step 4 defines an agent named `Explore`. Do NOT set `CLAUDE_CODE_SUBAGENT_MODEL_FORCE` unless the user asks, because it overrides per-agent choices. The main session model is separate (the user can use Opus for planning via /model). Tell the user to verify rather than assume: in `claude -p --output-format json` runs the `modelUsage` field lists tokens per model, otherwise check a subagent transcript. There are public bug reports about this variable interacting with a subagent's `model` field.

## Step 4: Create the `Explore` agent in `.claude/agents/` (skip if it already exists)
Frontmatter field names are camelCase and unrecognized fields are silently ignored, so match exactly.

`Explore.md` (the exact name `Explore`, capital E, so it overrides the built-in Explore agent; a project-level file overrides it, a plugin-shipped one does not)
```
---
name: Explore
description: Read-only search and file reading. Use for finding code, summarizing files, locating usages.
tools: Read, Grep, Glob, Bash
model: haiku
omitClaudeMd: true
maxTurns: 12
---
Find what the brief asks. Return file paths, line numbers and a short summary. Do not edit. Stop when you have the answer.
```
Tell the user this changes every exploration in this project to Haiku. In a test where the prompt named Explore (n=3) Haiku ran and the run was cheaper, but that drop was not explained; in 60 runs where the prompt did not name an agent nothing was delegated and costs did not change. It can only save money when Claude actually delegates. `omitClaudeMd` needs Claude Code 2.1.271 or later; unknown frontmatter fields are silently ignored on older versions, so check `claude --version`. Bash is included so it can use `ls`; remove it from `tools` if the user wants it strictly read-only. If a project already has `.claude/agents/explorer.md` from an older version, leave it unchanged.

## Step 4a: Create the `Editor` agent in `.claude/agents/` (skip if a file named `editor.md` in any letter case already exists, since case-insensitive systems would overwrite it; never overwrite)
The CLAUDE.md block names an `Editor` agent for edits, so create it the same way as `Explore`. The name is capital `Editor` to match `Explore` (Claude Code's docs only require a unique name, with examples like `code-reviewer`, and say the file name need not match; `Explore` must be capital because it overrides the built-in agent, `Editor` is capital only for consistency). If a 0.11.0 lowercase `editor.md` exists, do not create a second file: offer the rename described in the update skill (Part 3). Copy in `templates/agents/Editor.md`.

`Editor.md`
```
---
name: Editor
description: Carries out a clear, bounded editing brief: edits, renames, boilerplate, or running one stated check. Use when the parent gives exact files and the expected result. Not for design decisions or ambiguous work.
tools: Read, Edit, Write, Grep, Glob, Bash
model: sonnet
maxTurns: 25
---
Do exactly what the brief says, nothing more. Run the stated check and paste its raw output. If blocked or the brief is ambiguous, stop before editing and report instead of guessing. Report: files changed, check output, anything left undone. Keep it short.
```
Tell the user plainly: this is UNTESTED. A near-identical `worker` agent on Sonnet cost about 30% MORE than doing the edit in the main thread on 8-file and 40-file edits, with no gain in correctness (benchmark/RESULTS.md), and Claude only delegated in our tests when an agent was named. `Editor` is here because the owner prefers edits on Sonnet; it is not a measured saving. It has Write and Bash, so it can change or delete any file the session can; it keeps the project CLAUDE.md rules (no `omitClaudeMd`), and the main thread should check `git diff` and re-run the check, because an agent can report a pass it did not run. Opt out: delete `.claude/agents/Editor.md` and the edit line in the CLAUDE.md block.

## Step 4b: Optional agents `worker` and `reviewer` (OFF by default; create only if the user asks)
In three tests each (8 and 40 file edits; 3 and 8 planted bugs) they cost more than doing the work in the main thread and did not do it better, so they are no longer created by default. Copies are in `templates/optional/agents/`.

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
If the user asks for them, tell them: worker, 8-file edit Sonnet USD 0.48 vs USD 0.33 and 40-file edit USD 0.79 vs USD 0.60 (all correct either way); reviewer, planted bugs all found either way, Sonnet USD 0.33 vs USD 0.26 and USD 0.34 vs USD 0.26, Opus USD 2.50 vs USD 0.55. Recommend skipping them unless they have a task that fits. Tell the user: if a subagent does real reasoning (hard debugging, architecture), switch its `model` to `opus` or `inherit`; cheaper models can lower quality there. In an earlier test a read-only fan-out was about 60% cheaper with a Haiku explorer when it was used, but a side detail that all baseline runs noticed was missed in all later runs (cause not established). Use `Explore` for lookups, not judgment. The older read-only version (Read, Grep, Glob only) had no `ls`, and Glob results are capped, so in one real run it listed only 3 of a repo's top-level folders; the version above adds Bash for that, but verify answers that claim to be complete.

## Step 5: Brief template (when delegating)
Every brief contains: Goal (one sentence), Read (exact files or dirs), Do (numbered, minimal), Check (command that proves done), Stop when (condition). Name the agent explicitly ("Use the Explore agent to ..."); in our tests Claude did not delegate at all unless an agent was named. Never paste the whole conversation; every subagent starts with zero context.

## Step 6: Report
Output: files changed, before/after CLAUDE.md size, any area files or rules created, the settings key added, agents created, whether the global delegation rule was added (and where), the overhead report from Step 2c, and how to measure savings (compare `/context` before and after, and `/cost` or usage across a few comparable sessions). Do not promise a percentage. You may point to `benchmark/RESULTS.md` in the GitHub repo (small samples, one machine: about 21% lower cost from disabling seven large plugins on a trivial prompt; much lower cost on fan-outs when the prompt names `Explore` and the override is present; no effect from the env var; worker and reviewer cost more) and say results depend on the task and may not repeat. Without subagent work, expect little change. Long single conversations are usually the biggest cost and no setting fixes that: tell the user that `/clear` between tasks and `/compact` for long ones are the habits that help.

## Do not
- Delete the user's CLAUDE.md content without a backup and approval.
- Make CLAUDE.md longer than before without telling the user the token cost.
- Edit anything outside the project (including `~/.claude/`) except in Step 2d after a clear yes.
- Install third-party plugins or repos without the user verifying the source.
