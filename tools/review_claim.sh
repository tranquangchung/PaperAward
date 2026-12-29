#!/usr/bin/env bash
# Pick the next review candidate and claim it atomically-ish (mkdir is atomic).
# Prints the paper path once claimed; skips candidates whose claim dir already exists.
cd "$(dirname "$0")/.." || exit 1
for _ in $(seq 1 20); do
  pid_path=$(python3 -I tools/review_pick.py 2>/dev/null | tail -1)
  [ "$pid_path" = "NONE" ] && { echo NONE; exit 0; }
  id=$(basename "$pid_path" .json)
  if mkdir ".claims/review-$id" 2>/dev/null; then
    echo "$pid_path"
    exit 0
  fi
done
echo "NONE"