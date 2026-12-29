#!/bin/bash
# Retry any URL until it stops returning a Semantic Scholar 429 (or succeeds once).
# Usage: bash tools/retry_url.sh <url> <out.json> [max_minutes]
URL="$1"; OUT="$2"; MAXMIN="${3:-12}"
END=$(( $(date +%s) + MAXMIN*60 ))
while [ "$(date +%s)" -lt "$END" ]; do
  R=$(curl -s "$URL")
  if ! echo "$R" | grep -q '"code": "429"'; then
    echo "$R" > "$OUT"
    echo "GOT: $(echo "$R" | head -c 300)"
    exit 0
  fi
  sleep 75
done
echo "STILL 429 after ${MAXMIN}min"
exit 1