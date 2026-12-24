#!/usr/bin/env bash
# Patient batch retryer for Semantic Scholar citationCount (10 papers, one POST).
# Tries the batch endpoint with long backoff; writes .cache/citations.txt on success.
set -u
OUT="/data/tranquangchung/workspace/My_App/PaperAward/.cache/citations.txt"
BODY='{"ids":["ARXIV:1512.02595","ARXIV:1609.03499","ARXIV:1211.3711","ARXIV:1703.10135","ARXIV:2006.04558","ARXIV:2005.07143","ARXIV:2107.03312","ARXIV:2210.13438","ARXIV:2209.03143","ARXIV:2301.02111"]}'
IDS=(1512.02595 1609.03499 1211.3711 1703.10135 2006.04558 2005.07143 2107.03312 2210.13438 2209.03143 2301.02111)
for attempt in 1 2 3 4 5 6 7 8 9 10 11 12; do
  resp=$(curl -s --max-time 30 -X POST "https://api.semanticscholar.org/graph/v1/paper/batch?fields=citationCount" -H "Content-Type: application/json" -d "$BODY")
  n=$(printf '%s' "$resp" | grep -o '"citationCount": *[0-9]\+' | wc -l)
  if [ "$n" -eq 10 ]; then
    : > "$OUT"
    i=0
    for c in $(printf '%s' "$resp" | grep -o '"citationCount": *[0-9]\+' | grep -o '[0-9]\+$'); do
      printf '%s\t%s\n' "${IDS[$i]}" "$c" >> "$OUT"
      i=$((i + 1))
    done
    echo "SUCCESS attempt $attempt"
    cat "$OUT"
    exit 0
  fi
  echo "attempt $attempt: got $n/10 counts"
  sleep $((attempt * 60))
done
echo "GAVE UP after 12 attempts"
exit 1