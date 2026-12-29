#!/bin/bash
# For each paper without a review log, show why the scanner skips it.
cd "$(dirname "$0")/.." || exit 1
bash tools/unreviewed_check.sh | while read -r pid; do
  f=$(ls data/papers/*/"${pid}".json 2>/dev/null | head -n 1)
  [ -z "$f" ] && continue
  printf '%s: ' "$pid"
  python3 tools/claude_review_next.py --check "$f" 2>&1 | tail -n 1
done