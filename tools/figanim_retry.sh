#!/bin/bash
# Retry claiming a figanim paper after the queue was empty (cycle 180).
# Usage: bash tools/figanim_retry.sh [sleep_seconds] [max_attempts]
cd "$(dirname "$0")/.." || exit 1
SLEEP_SEC="${1:-600}"
MAX="${2:-3}"
for i in $(seq 1 "$MAX"); do
  sleep "$SLEEP_SEC"
  out=$(timeout 570 python3 tools/nextfig.py 2>&1)
  echo "$out"
  if ! echo "$out" | grep -q '^NONE'; then
    exit 0
  fi
done
echo "STILL-NONE after $MAX attempts"