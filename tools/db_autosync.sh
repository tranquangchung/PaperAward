#!/bin/bash
# Keep db/paperaward.sqlite in sync with the JSON files every 5 minutes
# (each distinct content of each item is kept in `versions`). Log: logs/db_sync.log
cd "$(dirname "$0")/.."
while true; do
  echo "$(date '+%F %T') $(python3 tools/db_sync.py 2>&1)" >> logs/db_sync.log
  sleep 300
done
