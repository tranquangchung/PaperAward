#!/usr/bin/env bash
# Poll S2 title-match endpoint for FastSpeech; write record to .cache/s2_fastspeech.json.
OUT=.cache/s2_fastspeech.json
RAW=.cache/s2_fastspeech_match.json
URL="https://api.semanticscholar.org/graph/v1/paper/search/match?query=FastSpeech%20Fast%20Robust%20and%20Controllable%20Text%20to%20Speech&fields=title,citationCount,externalIds"
END=$(( $(date +%s) + 25 * 60 ))
while [ "$(date +%s)" -lt "$END" ]; do
  RESP="$(curl -s "$URL")"
  if echo "$RESP" | grep -q '"citationCount"'; then
    echo "$RESP" > "$RAW"
    python3 - <<'EOF'
import json, sys
d = json.load(open('.cache/s2_fastspeech_match.json'))
rows = d.get('data') or []
for p in rows:
    ex = p.get('externalIds') or {}
    if ex.get('ArXiv') == '1905.09263' or p.get('title', '').lower().startswith('fastspeech:'):
        out = {"paperId": p["paperId"], "title": p["title"],
               "citationCount": p["citationCount"],
               "source": "https://api.semanticscholar.org/graph/v1/paper/" + p["paperId"] + "?fields=citationCount"}
        json.dump(out, open('.cache/s2_fastspeech.json', 'w'))
        print("FOUND", p["paperId"], p["citationCount"])
        sys.exit(0)
print("MATCH_BUT_NO_FASTSPEECH", [p.get('title') for p in rows])
sys.exit(1)
EOF
    if [ $? -eq 0 ]; then exit 0; fi
  fi
  sleep 70
done
echo '{"error":"timeout"}' > "$RAW"
exit 1