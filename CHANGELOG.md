# Changelog

## 0.4.0
- Added `/lean-token-setup:help`: a static page explaining every command and how it helps. It is marked `disable-model-invocation` so its description stays out of context; the plugin inspector estimates about 20 tokens always-on for it (the whole plugin about 139 at this version, an estimate, not a bill).

## 0.3.1
- Fix: `lean-plugins` now uses the exact plugin id shown by `claude plugin list`, including any suffix such as `@synced`. A bare name fails for plugins synced from a claude.ai account (found in real use).

## 0.3.0
- Added `lean-plugins` skill: per-project plugin profile with token costs, "enable/disable X here", update check that asks first, restore.

## 0.2.0
- Added split-by-area guidance (subfolder `CLAUDE.md`, path-scoped rules), an always-on overhead report, and a before/after `/context` check.

## 0.1.0
- Initial release: audit and slim `CLAUDE.md`, subagent model routing, three worker agents with turn caps, delegation brief template, benchmark protocol.
