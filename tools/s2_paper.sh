#!/usr/bin/env bash
# Poll Semantic Scholar paper endpoint until a real record lands in $2.
# usage: bash tools/s2_paper.sh <S2-paper-id> <out.json> [max_minutes]
ID="$1"; OUT="$2"; MAXMIN="${3:-25}"
URL="https://api.semanticscholar.org/graph/v1/paper/${ID}?fields=title,citationCount,externalIds"
END=$(( $(date +%s) + MAXMIN * 60 ))
while [ "$(date +%s)" -lt "$END" ]; do
  RESP="$(curl -s "$URL")"
  if echo "$RESP" | grep -q '"citationCount"'; then
    echo "$RESP" > "$OUT"
    exit 0
  fi
  sleep 45
done
echo '{"error":"timeout"}' > "$OUT"
exit 1