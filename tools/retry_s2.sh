#!/bin/bash
# Retry Semantic Scholar API for a paper until it returns JSON (no 429).
# Usage: bash tools/retry_s2.sh <arxiv-id> <out.json> [max_minutes]
ID="$1"; OUT="$2"; MAXMIN="${3:-12}"
END=$(( $(date +%s) + MAXMIN*60 ))
while [ "$(date +%s)" -lt "$END" ]; do
  R=$(curl -s "https://api.semanticscholar.org/graph/v1/paper/arXiv:$ID?fields=title,citationCount,venue,externalIds")
  if ! echo "$R" | grep -q '"code": "429"'; then
    echo "$R" > "$OUT"
    echo "GOT: $R" | head -c 400
    exit 0
  fi
  sleep 75
done
echo "STILL 429 after ${MAXMIN}min"
exit 1