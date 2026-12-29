#!/usr/bin/env bash
# Scan for next review paper and immediately claim it. Retries the scan on races.
cd "$(dirname "$0")/.." || exit 1
for attempt in 1 2 3 4 5 6; do
  path=$(timeout 570 python3 tools/claude_review_next.py 2>/dev/null | tail -n 1)
  [ -z "$path" ] && { echo "SCAN_EMPTY attempt=$attempt"; continue; }
  [ "$path" = "NONE" ] && { echo "SCAN_EMPTY_NONE attempt=$attempt"; continue; }
  id=$(basename "$path" .json)
  if mkdir ".claims/review-$id" 2>/dev/null; then
    echo "CLAIMED $path (attempt $attempt)"
    exit 0
  fi
  echo "RACE_LOST $path (attempt $attempt)"
done
echo "ALL_ATTEMPTS_RACED"
exit 2