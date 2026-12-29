#!/usr/bin/env bash
# Wait until a review candidate appears; print it and exit (background watcher).
cd "$(dirname "$0")/.." || exit 1
while true; do
  out=$(timeout 570 python3 tools/claude_review_next.py 2>/dev/null | tail -1)
  if [ -n "$out" ] && [ "$out" != "NONE" ]; then
    echo "CANDIDATE: $out"
    exit 0
  fi
  sleep 300
done