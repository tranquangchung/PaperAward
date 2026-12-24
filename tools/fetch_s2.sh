#!/bin/bash
# Retry Semantic Scholar batch POST until we get citation counts for all 14 papers.
# Writes /tmp/s2_results.json on success. Usage: bash tools/fetch_s2.sh
OUT=/tmp/s2_results.json
BODY='{"ids":["ARXIV:1301.3781","ARXIV:1409.0473","ARXIV:1409.3215","ARXIV:1508.07909","ARXIV:1910.10683","ARXIV:2001.08361","ARXIV:2203.15556","ARXIV:2104.09864","ARXIV:2205.14135","ARXIV:2302.13971","ARXIV:1707.06347","ARXIV:2210.03629","ARXIV:2305.14314","ARXIV:2309.06180"]}'
for i in $(seq 1 30); do
  sleep $((60 + RANDOM % 60))
  curl -s --max-time 60 "https://api.semanticscholar.org/graph/v1/paper/batch?fields=citationCount,externalIds" \
    -X POST -H "Content-Type: application/json" -d "$BODY" -o "$OUT.tmp"
  if grep -q '"citationCount"' "$OUT.tmp" 2>/dev/null; then
    mv "$OUT.tmp" "$OUT"
    echo "S2 success on attempt $i -> $OUT"
    exit 0
  fi
  echo "attempt $i failed: $(head -c 120 "$OUT.tmp" 2>/dev/null)"
done
echo "S2 gave up after 30 attempts"
exit 1