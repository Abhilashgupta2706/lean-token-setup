# Guide: set up, check, and measure

Step-by-step, in order. Nothing here claims a savings number. You measure your own.

## 0. Before you start: take a baseline

1. Open your project in Claude Code and start a fresh chat.
2. Run `/context` and write down the numbers for: total, CLAUDE.md ("Memory files"), MCP tools, MCP server instructions, Skills, Custom agents, Messages.

Without this "before" you cannot tell whether anything helped.

## 1. Install (once per machine)

In a terminal (this also works when your editor panel does not accept `/plugin`):

```
claude plugin marketplace add Abhilashgupta2706/lean-token-setup
claude plugin install lean-token-setup@lean-token-tools
```

Start a new chat. Type `/` and look for `lean-token-setup:lean-token-setup`, `lean-token-setup:lean-plugins`, `lean-token-setup:update` and `lean-token-setup:help` (the last one prints what every command does).

## 2. Update later

```
claude plugin marketplace update lean-token-tools
claude plugin update lean-token-setup@lean-token-tools
```

Then start a new chat. Background auto-update is a Claude Code setting that is off by default for third-party marketplaces; you turn it on yourself in `/plugin` (Marketplaces) or the editor's Manage plugins dialog. Updating a third-party plugin runs new code from its author, so check what changed first.

## 3. Run the project setup (once per project)

In the project, run `/lean-token-setup:lean-token-setup`. It will:

- audit `CLAUDE.md`, `.claude/settings.json` and `.claude/agents/`, and report sizes;
- back up anything it will change (`.bak`);
- show a keep / drop / move list and **wait for your yes**;
- leave a short `CLAUDE.md` (about 50 lines or fewer) alone, or rewrite a long one after your yes (the working rules are offered as optional);
- add an `Explore` agent (Haiku, overrides the built-in in this project) with a turn cap, and an `Editor` agent (Sonnet, untested, never overwritten) (the env var, `worker` and `reviewer` are optional extras, off by default);
- report other always-on overhead (plugins, MCP servers, skills) without changing it.

It is safe to re-run. If everything is already in place it changes nothing.

## 4. Trim plugins for this project

Run `/lean-token-setup:lean-plugins`. It lists installed plugins with their token cost and proposes keep / disable for this project. Approve plugin by plugin. It applies with `--scope local`, so **only this project** changes (see scope below). Then reload (`/reload-plugins`, or reload the editor window and open a new chat).

To change one later, just say "enable X here" or "disable X here".

## 5. Check that it worked

| Check | How | What good looks like |
|---|---|---|
| Files exist | Look for `CLAUDE.md` (root), `.claude/settings.json`, `.claude/agents/Explore.md` | All present |
| Settings key | Only if you chose the optional env var: open `.claude/settings.json` | `env` contains `CLAUDE_CODE_SUBAGENT_MODEL` (it did not change subagent models in our tests) |
| Context | Fresh chat, run `/context`, compare with your baseline | Lower Skills / plugin lines; MCP unchanged until you trim connectors |
| Subagent model | Ask Claude to "use the Explore agent" (by name) on something small, then open the newest subagent transcript and search for `"model"`. In headless runs, read `modelUsage` in the JSON. | Haiku for `Explore`; with an Opus main model, Sonnet for general subagents |
| Which models ran | Install the separate `lean-token-usage` plugin, then run `/lean-token-usage:usage` after a session that used subagents | Haiku/Sonnet rows for subagent work; shows what ran, not savings |
| Turn cap | Give an agent an oversized task | It stops with a partial result instead of looping |
| Real usage | Compare usage over several similar sessions, or run `benchmark/` | A clear, repeatable difference |

Optional: `/lean-token-usage:usage --price-ratio 2.5` (use your own number) adds a tentative upper-bound estimate of the saving. It assumes the same tokens would have been used without routing, so it overstates (42% estimated vs 30% measured in our one test).

Subagent transcripts have been reported at `~/.claude/projects/<project>/<session>/subagents/agent-<id>.jsonl` (path seen in a public bug report; it can vary by version).

There are public bug reports about the subagent model env var interacting with a subagent's own `model` field. **Always verify which model actually ran.**

## 6. Where tokens actually go (what `/context` shows)

| Category | Can this repo change it? |
|---|---|
| Project/user `CLAUDE.md` and memory files | Yes, but often already small |
| MCP tools and MCP server instructions | Not by this repo. Review with `claude mcp list` and remove or disable servers you do not need for the project |
| Skills and plugins | Yes, via `lean-plugins` (per project) |
| Custom agents | Tiny (tens of tokens each) |
| System prompt and system tools | No, built in |
| Messages | Grows as you work. Use `/clear` between unrelated tasks |
| Main model | Your choice. Opus costs more than Sonnet; switch with `/model` |

In one project we measured, a fresh session had about 22k of fixed system prompt and tools, 15k to 30k of MCP tools and instructions (the MCP row differed by 15k between two sessions with the same setup), about 10k of skills, and under 1k of memory files, plus about 17k of startup content in Messages. That is one example, not a rule: check your own `/context`, and compare sessions only when they started fresh. See `benchmark/RESULTS.md`.

Context size is not the same as billed cost. Repeated fixed context is often cached, so do not convert these numbers directly into a bill or a limit percentage.

## 7. Scope: project vs global

- `lean-plugins` uses `--scope local`. It writes `.claude/settings.local.json` in the current project and leaves the plugin installed. Other projects are unaffected.
- A command run without `--scope local` (or with `--scope user`) changes your user settings and affects every project. The skills never do that.
- Add `.claude/settings.local.json` to `.gitignore`; it is personal.
- Plugin hot-loading is not possible: a change applies after a reload or restart.

## 8. Undo

- Re-enable a plugin here: `claude plugin enable <name> --scope local`.
- Restore a rewritten file: use the `.bak` copy, or `git checkout -- CLAUDE.md` if the old one was committed.
- Remove the setup entirely: `claude plugin uninstall lean-token-setup@lean-token-tools`.

## 9. Housekeeping while you are here

- Never commit secrets. If `/lean-token-setup:lean-token-setup` or you notice credentials in tracked files, **rotate them first**, then move the new values to environment variables kept in an ignored file. Moving values alone does not remove them from git history.
- Keep one project `CLAUDE.md` location (root or `.claude/`), not both.
- Keep `CLAUDE.md` under about 200 lines (Anthropic's guidance); this repo targets under 60 and leaves files of about 50 lines or fewer alone.
- Subagent savings show up when you delegate: name the `Explore` agent in your requests. The env var is unproven (see README).

## 10. What to use when (what we measured, and what is only advice)

Measured here (small samples, one repo, one machine; see `benchmark/RESULTS.md`):
- **Searching or summarizing many folders or files:** say "Use the Explore agent, one per folder, in parallel ...". With the project `Explore` override this was cheaper in every run (about 2x with a light config, 4x with a heavy global setup). If you do not name it, Claude often does not delegate and nothing changes.
- **Many large plugins enabled:** run `/lean-token-setup:lean-plugins` and disable the ones this project does not need. Disabling seven large plugins cut a trivial prompt's cost about 21%. Small plugins save little.
- **Delegation preference (0.10.0, untested):** the CLAUDE.md block tells Claude to send read-only work to Haiku agents, every edit and its test run to Sonnet agents, keep the main thread for thinking, and answer briefly. This is the owner's preference, not a measured saving: our tests found `worker` agents cost more on small edits. Delete those lines between the markers if you prefer the measured behavior.
- **`Editor` agent (0.11.0, untested):** `.claude/agents/Editor.md`, Sonnet, for bounded edits with a stated check. Ask for it by name with exact files and a check command, then check `git diff` yourself. It has Write and Bash. To measure: run the same 5 edit tasks with and without it, compare `/lean-token-usage:usage` totals and pass/fail. Opt out: delete the file and the edit line in the block.
- **Mechanical edits or reviews (measured):** without the preference above, do them in the main thread. Our `worker` and `reviewer` agents cost more and were not better in three tests each, so they are no longer set up by default.
- **Check what you spent:** `/lean-token-usage:usage` for tokens per model, and Claude Code's built-in `/usage` for cost and plan limits.

Advice from Anthropic's docs that we did not measure: `/clear` between unrelated tasks, `/compact` at natural breaks, Sonnet for routine work and Opus only for hard reasoning, keep `CLAUDE.md` short, prefer CLI tools over MCP servers, disable unused MCP servers. In our own sessions the long conversation itself was usually the biggest cost, so these habits matter more than any setting here.


## Updating
To see which version you have installed, run `/lean-token-setup:help` (0.11.2 and later; it reads the plugin's own `plugin.json`, and says so if it cannot) or `claude plugin list` in a terminal, which also shows `lean-token-usage`.

Run `/lean-token-setup:update`. It refreshes the marketplace, shows installed versions, updates only what you approve, and then offers to remove leftovers from version 0.8.0 (worker, reviewer, the subagent env var, the old global `explorer` rule), asking before each. Then run `/reload-plugins` or restart. Manual equivalent, in PowerShell, cmd, bash or zsh (same syntax everywhere):

```
claude plugin marketplace update lean-token-tools
claude plugin list
claude plugin update lean-token-setup@lean-token-tools
claude plugin update lean-token-usage@lean-token-tools
```
These are plain arguments, so they are identical in PowerShell, cmd, bash and zsh. Run them in a normal terminal, then restart Claude Code (or `/reload-plugins` inside a session). In scripts without a terminal add `--yes` to `claude plugin update`. `claude plugin update` takes `--scope user|project|local` if the plugin is installed in more than one scope (default: auto-detect). Checked against `claude plugin --help` on Claude Code 2.1.341, and run in Windows PowerShell 5.1 (lean-token-setup 0.8.0 to 0.8.1; not run in cmd, bash or zsh).
