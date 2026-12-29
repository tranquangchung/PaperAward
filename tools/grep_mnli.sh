#!/bin/bash
# Identity-check + MNLI line scan for cached candidate papers.
for f in "$@"; do
  echo "=== $f ==="
  head -c 150 "$f" | tr '\n' ' '
  echo ""
  grep -a -n "MNLI" "$f" | grep -aE "[0-9]{2}\.[0-9]" | head -8 | cut -c1-220
done