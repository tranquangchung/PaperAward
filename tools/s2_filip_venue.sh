#!/usr/bin/env bash
# Poll Semantic Scholar graph API for FILIP venue until a record lands.
# usage: bash tools/s2_filip_venue.sh   (writes .cache/s2-filip-api.json)
URL="https://api.semanticscholar.org/graph/v1/paper/arXiv:2111.07783?fields=title,venue,year,publicationVenue,externalIds"
OUT=".cache/s2-filip-api.json"
END=$(( $(date +%s) + 20 * 60 ))
while [ "$(date +%s)" -lt "$END" ]; do
  RESP="$(curl -s --max-time 30 "$URL")"
  if echo "$RESP" | grep -q '"title"'; then
    echo "$RESP" > "$OUT"
    echo "GOT: $RESP"
    exit 0
  fi
  sleep 50
done
echo '{"error":"timeout"}' > "$OUT"
echo "TIMEOUT"
exit 1