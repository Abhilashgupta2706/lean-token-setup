#!/usr/bin/env bash
# Runs each task in tasks.txt N times with `claude -p` from the CURRENT directory
# and saves one JSON file per run in results/<label>/.
# Usage (from the repo or COPY you want to measure):
#   bash /path/to/benchmark/run.sh <label> [runs-per-task] [model]
#   e.g. bash run.sh baseline 3 sonnet
# Use the SAME runs and model for every label you compare.
# Lines starting with # are skipped. Lines starting with "[after-only] " are
# skipped when the label is "baseline" (they need agents the setup creates).
# Tasks are read-only on purpose: --permission-mode plan blocks edits.
set -euo pipefail
label="${1:?label required (e.g. baseline or lean)}"
runs="${2:-3}"
model="${3:-sonnet}"
here="$(cd "$(dirname "$0")" && pwd)"
outdir="$here/results/$label"
mkdir -p "$outdir"
n=0
while IFS= read -r task; do
  [ -z "$task" ] && continue
  case "$task" in \#*) continue ;; esac
  n=$((n + 1))
  case "$task" in
    "[after-only] "*)
      [ "$label" = "baseline" ] && { echo "[$label] skip task $n (after-only)" >&2; continue; }
      task="${task#\[after-only\] }" ;;
  esac
  for i in $(seq 1 "$runs"); do
    f="$outdir/task${n}_run${i}.json"
    echo "[$label] task $n run $i ($model)" >&2
    # < /dev/null avoids a harmless "no stdin data" warning in -p mode
    if ! claude -p "$task" --model "$model" --output-format json \
         --permission-mode plan --no-session-persistence \
         < /dev/null > "$f" 2> "$f.err"; then
      echo '{"error":"run failed"}' > "$f"
    fi
  done
done < "$here/tasks.txt"
echo "Done. Summarize with: bash summarize.sh $label" >&2
