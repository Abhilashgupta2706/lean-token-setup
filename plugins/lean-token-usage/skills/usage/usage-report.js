#!/usr/bin/env node
// usage-report.js: tokens per model for a Claude Code project session, subagents included.
// Reads only model names and token counts from transcript files (never message text).
// Reports what RAN. It does not compute savings, costs or "what it would have cost".
//
// Usage: node usage-report.js [--session <id-prefix>] [--all] [--json] [--price-ratio <R>] [--cwd <path>] [--dir <project-transcript-dir>]
// --price-ratio R (opt-in, YOUR assumption: main-model price per token / other-model price per token) adds a
// clearly labeled TENTATIVE estimate. It is never computed unless you pass it.
// Default: the most recently modified session of the project in the current directory.
"use strict";
const fs = require("fs");
const path = require("path");
const os = require("os");

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };

const configDir = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), ".claude");
const sanitize = (p) => p.replace(/[^a-zA-Z0-9]/g, "-");

function findProjectDir() {
  if (opt("--dir")) return opt("--dir");
  const root = path.join(configDir, "projects");
  if (!fs.existsSync(root)) return null;
  const want = sanitize(opt("--cwd") || process.cwd()).toLowerCase();
  const hit = fs.readdirSync(root).find((d) => d.toLowerCase() === want);
  return hit ? path.join(root, hit) : null;
}

function readJsonl(file) {
  let text;
  try { text = fs.readFileSync(file, "utf8"); } catch (e) { return []; }
  const out = [];
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    try { out.push(JSON.parse(line)); } catch (e) { /* skip a partial last line */ }
  }
  return out;
}

// One entry per API message: if a message id repeats, keep the line with the most output tokens.
function usageEntries(file) {
  const byKey = new Map();
  readJsonl(file).forEach((rec, idx) => {
    if (rec.type !== "assistant" || !rec.message || !rec.message.usage) return;
    const model = rec.message.model;
    if (!model || model.startsWith("<")) return;
    const u = rec.message.usage;
    const e = {
      model,
      input: u.input_tokens || 0,
      cacheRead: u.cache_read_input_tokens || 0,
      cacheCreate: u.cache_creation_input_tokens || 0,
      output: u.output_tokens || 0,
    };
    const key = rec.message.id || ("line" + idx);
    const prev = byKey.get(key);
    if (!prev || e.output >= prev.output) byKey.set(key, e);
  });
  return [...byKey.values()];
}

function sessionFiles(projectDir) {
  return fs.readdirSync(projectDir)
    .filter((f) => f.endsWith(".jsonl"))
    .map((f) => ({ id: f.slice(0, -6), file: path.join(projectDir, f), mtime: fs.statSync(path.join(projectDir, f)).mtimeMs }))
    .sort((a, b) => b.mtime - a.mtime);
}

function subagentFiles(projectDir, sessionId) {
  const dir = path.join(projectDir, sessionId, "subagents");
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((f) => /^agent-.*\.jsonl$/.test(f)) // skips workflow journal.jsonl files
    .map((f) => path.join(dir, f));
}

const projectDir = findProjectDir();
if (!projectDir || !fs.existsSync(projectDir)) {
  console.error("No transcripts found for this project (looked under " + path.join(configDir, "projects") + ").\n" +
    "Run this from your project folder, or pass --dir <transcript folder>. Headless runs with --no-session-persistence leave no transcript.");
  process.exit(1);
}
let sessions = sessionFiles(projectDir);
if (opt("--session")) sessions = sessions.filter((s) => s.id.startsWith(opt("--session")));
else if (!flag("--all")) sessions = sessions.slice(0, 1);
if (sessions.length === 0) { console.error("No matching session transcript."); process.exit(1); }

const rows = new Map(); // "role|model" -> totals
function add(role, e) {
  const k = role + "|" + e.model;
  const r = rows.get(k) || { role, model: e.model, msgs: 0, input: 0, cacheRead: 0, cacheCreate: 0, output: 0 };
  r.msgs++; r.input += e.input; r.cacheRead += e.cacheRead; r.cacheCreate += e.cacheCreate; r.output += e.output;
  rows.set(k, r);
}
let subFiles = 0;
for (const s of sessions) {
  usageEntries(s.file).forEach((e) => add("main", e));
  for (const f of subagentFiles(projectDir, s.id)) { subFiles++; usageEntries(f).forEach((e) => add("subagent", e)); }
}

const list = [...rows.values()].map((r) => ({ ...r, prompt: r.input + r.cacheRead + r.cacheCreate }))
  .sort((a, b) => (a.role === b.role ? b.prompt - a.prompt : a.role === "main" ? -1 : 1));
const total = list.reduce((a, r) => ({ prompt: a.prompt + r.prompt, output: a.output + r.output,
  input: a.input + r.input, cacheRead: a.cacheRead + r.cacheRead, cacheCreate: a.cacheCreate + r.cacheCreate }),
  { prompt: 0, output: 0, input: 0, cacheRead: 0, cacheCreate: 0 });
const mainRows = list.filter((r) => r.role === "main");
const mainModel = mainRows.length ? mainRows.reduce((a, b) => (b.prompt > a.prompt ? b : a)).model : null;
const other = list.filter((r) => r.model !== mainModel).reduce((a, r) => a + r.prompt, 0);
const otherPct = total.prompt ? Math.round((100 * other) / total.prompt) : 0;
// Where the "other models" share comes from: subagents, or main-thread turns after a /model switch.
const pctOf = (x) => (total.prompt ? Math.round((100 * x) / total.prompt) : 0);
const sumP = (rs) => rs.reduce((a, r) => a + r.prompt, 0);
const subRows = list.filter((r) => r.role === "subagent");
const subPct = pctOf(sumP(subRows));
const subOtherPct = pctOf(sumP(subRows.filter((r) => r.model !== mainModel)));
const mainOtherPct = pctOf(sumP(mainRows.filter((r) => r.model !== mainModel)));
const mainMsgs = mainRows.reduce((a, r) => a + r.msgs, 0);
const mainAvg = mainMsgs ? Math.round(sumP(mainRows) / mainMsgs) : 0;
// Rule of thumb, not a measurement: one session, 30+ main messages, average 150k+ prompt tokens per message.
const longChat = sessions.length === 1 && mainMsgs >= 30 && mainAvg >= 150000;
const ratioArg = opt("--price-ratio");
const ratio = ratioArg === undefined ? null : parseFloat(ratioArg);
let estPct = null; // tentative upper-bound estimate; only when the user supplies a ratio
if (ratio !== null && ratio > 1 && mainModel) {
  const tok = (r) => r.prompt + r.output;
  const otherT = list.filter((r) => r.model !== mainModel).reduce((a, r) => a + tok(r), 0);
  const allT = list.reduce((a, r) => a + tok(r), 0);
  estPct = allT ? Math.round((100 * otherT * (1 - 1 / ratio)) / allT) : 0;
}
const bar = (pct) => { const k = Math.max(0, Math.min(20, Math.round(pct / 5))); return "[" + "#".repeat(k) + "-".repeat(20 - k) + "] " + pct + "%"; };

if (flag("--json")) {
  console.log(JSON.stringify({ sessions: sessions.map((s) => s.id), subagentTranscripts: subFiles, mainModel, rows: list, total, shareOnOtherModelsPct: otherPct, subagentSharePct: subPct, subagentOnOtherModelsPct: subOtherPct, mainThreadOnAnotherModelPct: mainOtherPct, mainAvgPromptPerMessage: mainAvg, longChatHint: longChat, tentativeEstimate: estPct === null ? null : { upperBoundSavingPct: estPct, assumedPriceRatio: ratio, note: "assumes the same tokens would have been used; one test: estimate 42% vs measured 30%" } }, null, 2));
  process.exit(0);
}
const n = (x) => x.toLocaleString("en-US");
const short = (m) => m.replace(/^claude-/, "");
console.log("Session" + (sessions.length > 1 ? "s" : "") + ": " + sessions.map((s) => s.id.slice(0, 8)).join(", ") +
  "  (" + subFiles + " subagent transcript" + (subFiles === 1 ? "" : "s") + "; the live session file may still be growing)\n");
console.log(["Source".padEnd(9), "Model".padEnd(20), "Msgs".padStart(5), "Prompt tokens".padStart(14), "Output tokens".padStart(14)].join(" "));
for (const r of list) console.log([r.role.padEnd(9), short(r.model).padEnd(20), n(r.msgs).padStart(5), n(r.prompt).padStart(14), n(r.output).padStart(14)].join(" "));
console.log("\nTotal prompt tokens: " + n(total.prompt) + "  (uncached input " + n(total.input) + ", cache read " + n(total.cacheRead) + ", cache creation " + n(total.cacheCreate) + ")");
console.log("Total output tokens: " + n(total.output));
if (mainModel) {
  console.log("Prompt tokens on models other than the main thread's (" + short(mainModel) + "):\n  " + bar(otherPct) + "   (measured)");
  console.log("  Where it comes from, as % of all prompt tokens: subagents on other models " + subOtherPct + "%, main-thread turns on another model " + mainOtherPct + "% (non-zero means the main thread ran on more than one model, e.g. after /model).");
  console.log("Subagents, any model: " + subPct + "% of all prompt tokens");
}
if (ratioArg !== undefined && estPct === null) console.log("\n--price-ratio must be a number greater than 1 (and a main model must be present); no estimate shown.");
if (estPct !== null) {
  console.log("\nTENTATIVE ESTIMATE (opt-in, not a measurement):\n  " + bar(estPct) + "   upper bound on saving vs running everything on " + short(mainModel));
  console.log("  Based on YOUR assumed price ratio of " + ratio + ":1 and the assumption that the same tokens would have been used without routing.");
  console.log("  In our one test this method gave 42% where the measured saving was 30%. Treat it as an upper bound, not a result.");
}
if (longChat) console.log("\nHint: the main thread averaged " + n(mainAvg) + " prompt tokens per message over " + n(mainMsgs) + " messages. Each turn re-reads the whole conversation, so a fresh chat (/clear) or /compact between tasks lowers it. (Shown for a single session with 30+ main messages averaging 150,000+ prompt tokens; that threshold is a rule of thumb, not a measurement.)");
console.log("\nNotes:\n- This shows what ran, not what was saved. Cost is never computed (use /cost). A savings estimate appears only if you pass --price-ratio, and then it is labeled tentative.\n" +
  "- \"Prompt tokens\" = input + cache read + cache creation, summed over every API message, so the fixed prefix is counted again on each turn.\n" +
  "- Messages are de-duplicated by message id (highest output count kept); not verified against every Claude Code version.\n" +
  "- A larger share on cheaper models is not by itself proof of lower cost or of equal quality. See benchmark/RESULTS.md.");
