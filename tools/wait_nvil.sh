#!/bin/bash
# Notify when data/papers/ml/nvil-icml2014.json passes the 3h --check window
# (mtime 2026-12-27 04:25 UTC + 3h = 07:25 UTC).
t=$(date -d '2026-12-27 07:26:00' +%s)
now=$(date +%s)
while [ "$now" -lt "$t" ]; do
  sleep 30
  now=$(date +%s)
done
echo "NVIL-3H-WINDOW-OPEN at $(date -u +%H:%M:%S) UTC"