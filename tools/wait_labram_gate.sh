#!/bin/bash
# Wait until data/papers/ml/labram-iclr2024.json is >3h old (review gate SAFE),
# re-arms automatically if a peer modifies it again.
f="data/papers/ml/labram-iclr2024.json"
while true; do
  m=$(stat -c %Y "$f" 2>/dev/null || echo 0)
  n=$(date +%s)
  if [ $((n - m)) -ge 10800 ]; then
    echo "GATE SAFE $(date -u '+%F %T UTC') mtime=$(date -u -d "@$m" '+%F %T UTC')"
    exit 0
  fi
  sleep 120
done