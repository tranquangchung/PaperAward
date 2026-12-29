#!/usr/bin/env bash
# Wait until a file's mtime is older than STABLE seconds (worker idle) or MAXWAIT elapses.
# Usage: bash tools/wait_stable.sh <path> [stable_secs=120] [maxwait_secs=900]
file="$1"
stable="${2:-120}"
maxwait="${3:-900}"
elapsed=0
while true; do
  if [ ! -e "$file" ]; then
    echo "GONE $file"
    exit 1
  fi
  now=$(date +%s)
  mt=$(stat -c '%Y' "$file")
  age=$((now - mt))
  if [ "$age" -ge "$stable" ]; then
    echo "STABLE age=${age}s $file"
    exit 0
  fi
  if [ "$elapsed" -ge "$maxwait" ]; then
    echo "TIMEOUT age=${age}s $file"
    exit 2
  fi
  sleep 10
  elapsed=$((elapsed + 10))
done