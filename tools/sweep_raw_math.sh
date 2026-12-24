#!/usr/bin/env bash
# Sweep paper JSONs for bare (unwrapped) math in prose fields.
cd "$(dirname "$0")/.." || exit 1
for f in "$@"; do
  out=$(python3 tools/find_raw_math.py "$f" 2>&1)
  echo "== $f"
  echo "$out"
done