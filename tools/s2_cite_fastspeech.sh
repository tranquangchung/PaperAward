#!/usr/bin/env bash
# Poll S2 search for the FastSpeech paper; extract citationCount when found.
# Writes raw search to .cache/s2_fastspeech_search.json and
# {"paperId":..,"citationCount":..,"source":..} to .cache/s2_fastspeech.json.
OUT=.cache/s2_fastspeech_search.json
FIN=.cache/s2_fastspeech.json
URL="https://api.semanticscholar.org/graph/v1/paper/search?query=FastSpeech&fields=title,citationCount,externalIds&limit=100"
END=$(( $(date +%s) + 25 * 60 ))
while [ "$(date +%s)" -lt "$END" ]; do
  RESP="$(curl -s "$URL")"
  if echo "$RESP" | grep -q '"total"'; then
    echo "$RESP" > "$OUT"
    python3 - <<'EOF'
import json, sys
d = json.load(open('.cache/s2_fastspeech_search.json'))
for p in d.get('data', []):
    ex = p.get('externalIds') or {}
    if ex.get('ArXiv') == '1905.09263' or p.get('title', '').lower().startswith('fastspeech:'):
        out = {"paperId": p["paperId"], "title": p["title"],
               "citationCount": p["citationCount"],
               "source": "https://api.semanticscholar.org/graph/v1/paper/" + p["paperId"] + "?fields=citationCount"}
        json.dump(out, open('.cache/s2_fastspeech.json', 'w'))
        print("FOUND", p["paperId"], p["citationCount"])
        sys.exit(0)
print("SEARCH_OK_BUT_NOT_IN_TOP100")
sys.exit(1)
EOF
    if [ $? -eq 0 ]; then exit 0; fi
  fi
  sleep 45
done
echo '{"error":"timeout"}' > "$FIN"
exit 1