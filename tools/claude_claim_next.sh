#!/usr/bin/env bash
# Scan for next reviewable paper, then claim it immediately (shrinks race window).
# Retries up to 4 times if a parallel session snatched the claim mid-scan.
for attempt in 1 2 3 4; do
  f=$(timeout 570 python3 tools/claude_review_next.py | head -n 1)
  if [ -z "$f" ] || [ "$f" = "NONE" ]; then echo "NONE"; exit 0; fi
  pid=$(basename "$f" .json)
  if mkdir ".claims/review-$pid" 2>/dev/null; then
    echo "CLAIMED $f (attempt $attempt)"
    exit 0
  fi
  echo "RACED $f (attempt $attempt), rescanning..." >&2
done
echo "GAVEUP"