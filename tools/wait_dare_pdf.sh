#!/usr/bin/env bash
# Exit when .cache/2311.03099.pdf stops growing for 30s (download finished).
f=.cache/2311.03099.pdf
while :; do
  a=$(stat -c%s "$f" 2>/dev/null || echo 0)
  sleep 30
  b=$(stat -c%s "$f" 2>/dev/null || echo 0)
  if [ "$a" = "$b" ]; then
    echo "stable at $b bytes"
    exit 0
  fi
done