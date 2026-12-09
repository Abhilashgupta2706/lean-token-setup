#!/usr/bin/env bash
# Prints total runs, total cost and total tokens for a results file. Requires jq.
set -euo pipefail
f="$(cd "$(dirname "$0")" && pwd)/results/${1:?label required}.jsonl"
jq -s '{
  runs: length,
  total_cost_usd: (map(.total_cost_usd // 0) | add),
  input_tokens: (map(.usage.input_tokens // 0) | add),
  output_tokens: (map(.usage.output_tokens // 0) | add),
  cache_read_tokens: (map(.usage.cache_read_input_tokens // 0) | add),
  cache_creation_tokens: (map(.usage.cache_creation_input_tokens // 0) | add)
}' "$f"
