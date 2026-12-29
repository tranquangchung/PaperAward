#!/usr/bin/env bash
# Poll for a status file in a claim dir; exit 0 when it appears.
# usage: bash tools/watch_claim_status.sh <claim-dir> [timeout-seconds]
CLAIM_DIR="$1"
TIMEOUT="${2:-3600}"
elapsed=0
while [ ! -f "$CLAIM_DIR/status" ]; do
  if [ "$elapsed" -ge "$TIMEOUT" ]; then
    echo "TIMEOUT: no status file in $CLAIM_DIR after ${TIMEOUT}s"
    exit 1
  fi
  sleep 10
  elapsed=$((elapsed + 10))
done
echo "STATUS APPEARED: $(ls "$CLAIM_DIR/status")"