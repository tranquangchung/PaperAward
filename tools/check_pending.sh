#!/bin/bash
# Re-check --check safety for papers with proven fixes blocked earlier.
cd "$(dirname "$0")/.." || exit 1
for id in yolact tabddpm tinystories lejeapa uniter swesmith uma pixart-sigma gkp; do
  f=$(ls data/papers/*/"$id"* 2>/dev/null | head -n 1)
  if [ -z "$f" ]; then
    echo "$id NOFILE"
    continue
  fi
  r=$(python3 tools/claude_review_next.py --check "$f" 2>&1 | head -n 1)
  echo "$id $r"
done