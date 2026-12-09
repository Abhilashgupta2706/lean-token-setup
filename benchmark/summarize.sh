#!/usr/bin/env bash
# Prints one line per run and a per-task summary. Requires jq.
# Usage: bash summarize.sh <label>
# "prompt tokens" = input + cache read + cache creation, summed over ALL models in
# modelUsage (subagent models included). The top-level "usage" field covers only the
# main thread, so do not use it for subagent tasks.
set -euo pipefail
dir="$(cd "$(dirname "$0")" && pwd)/results/${1:?label required}"
shopt -s nullglob
files=("$dir"/*.json)
[ ${#files[@]} -gt 0 ] || { echo "no results in $dir" >&2; exit 1; }
echo "run | turns | prompt_tokens | out_tokens | cost_usd | models (prompt tokens each)"
for f in "${files[@]}"; do
  jq -r --arg n "$(basename "$f" .json)" '
    if .modelUsage == null then "\($n) | failed"
    else
      ([.modelUsage[] | .inputTokens + .cacheReadInputTokens + .cacheCreationInputTokens] | add) as $p
      | ([.modelUsage[] | .outputTokens] | add) as $o
      | ([.modelUsage | to_entries[]
          | "\(.key | sub("claude-"; ""))=\(.value.inputTokens + .value.cacheReadInputTokens + .value.cacheCreationInputTokens)"]
         | join(" ")) as $m
      | "\($n) | \(.num_turns) | \($p) | \($o) | \(.total_cost_usd * 10000 | round / 10000) | \($m)"
    end' "$f"
done
echo
echo "task | runs | mean prompt | min-max | spread % | mean cost"
jq -n -r '
  [inputs | select(.modelUsage != null)
   | { t: (input_filename | split("/")[-1] | split("_run")[0]),
       p: ([.modelUsage[] | .inputTokens + .cacheReadInputTokens + .cacheCreationInputTokens] | add),
       c: .total_cost_usd }]
  | group_by(.t)[]
  | (map(.p) | add / length) as $mp
  | (map(.c) | add / length) as $mc
  | "\(.[0].t) | \(length) | \($mp | floor) | \(map(.p) | min)-\(map(.p) | max) | \(((map(.p) | max) - (map(.p) | min)) / $mp * 100 | floor) | \($mc * 1000 | floor / 1000)"
' "${files[@]}"
echo
echo "Reminder: a difference smaller than the spread between your own baseline runs is noise."
