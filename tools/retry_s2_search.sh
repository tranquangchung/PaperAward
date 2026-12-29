#!/usr/bin/env bash
# Poll Semantic Scholar paper-search until a non-429 answer lands in $2.
# usage: bash tools/retry_s2_search.sh "<query>" <out.json> [max_minutes]
Q="$1"; OUT="$2"; MAXMIN="${3:-30}"
URL="https://api.semanticscholar.org/graph/v1/paper/search?query=${Q}&fields=title,citationCount,externalIds&limit=3"
END=$(( $(date +%s) + MAXMIN * 60 ))
while [ "$(date +%s)" -lt "$END" ]; do
  RESP="$(curl -s "$URL")"
  if ! echo "$RESP" | grep -q '"code": *"4\?29"'; then
    echo "$RESP" > "$OUT"
    exit 0
  fi
  sleep 60
done
echo '{"error":"timeout"}' > "$OUT"
exit 1