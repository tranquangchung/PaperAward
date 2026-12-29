#!/bin/bash
# Print next unreviewed paper and atomically claim it for the Claude reviewer.
# Usage: bash tools/claim_next_review.sh
cd "$(dirname "$0")/.." || exit 1
for _ in 1 2 3 4 5 6 7 8 9 10; do
  f=$(python3 tools/claude_review_next.py 2>/dev/null | tail -n 1)
  case "$f" in data/papers/*/*.json) ;; *) echo "NONE: $f"; exit 0;; esac
  pid=$(basename "$f" .json)
  if mkdir ".claims/review-$pid" 2>/dev/null; then
    echo "$f"
    exit 0
  fi
  # claimed by peer in the gap; loop again
done
echo "RACE: could not claim in 10 tries"