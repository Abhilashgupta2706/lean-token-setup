#!/usr/bin/env bash
# Runs each task in tasks.txt N times in the current directory using `claude -p`
# and appends cost/usage JSON to results/<label>.jsonl.
# Usage: bash run.sh <label> [runs-per-task]   e.g. bash run.sh baseline 3
# NOTE: written against `claude -p --output-format json`; not yet run end-to-end
# by the author. Check the first output line before trusting the numbers.
set -euo pipefail
label="${1:?label required (e.g. baseline or lean)}"
runs="${2:-3}"
here="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$here/results"
out="$here/results/$label.jsonl"
while IFS= read -r task; do
  [ -z "$task" ] && continue
  for i in $(seq 1 "$runs"); do
    echo "[$label] run $i: $task" >&2
    claude -p "$task" --output-format json >> "$out" || echo '{"error":"run failed"}' >> "$out"
  done
done < "$here/tasks.txt"
echo "Done. Summarize with: bash summarize.sh $label" >&2
