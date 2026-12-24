#!/usr/bin/env bash
# Fetch citationCount from Semantic Scholar for the 10 new speech papers.
# Retries with backoff on 429. Output: .cache/citations.txt "id<TAB>citationCount"
set -u
IDS="1512.02595 1609.03499 1211.3711 1703.10135 2006.04558 2005.07143 2107.03312 2210.13438 2209.03143 2301.02111"
OUT="/data/tranquangchung/workspace/My_App/PaperAward/.cache/citations.txt"
: > "$OUT"
for id in $IDS; do
  for attempt in 1 2 3 4 5 6; do
    resp=$(curl -s --max-time 30 "https://api.semanticscholar.org/graph/v1/paper/arXiv:${id}?fields=citationCount")
    count=$(printf '%s' "$resp" | grep -o '"citationCount":[0-9]*' | cut -d: -f2)
    if [ -n "$count" ]; then
      printf '%s\t%s\n' "$id" "$count" >> "$OUT"
      echo "OK $id -> $count"
      break
    fi
    sleep $((attempt * 10))
  done
  [ -n "${count:-}" ] || echo "FAIL $id"
  sleep 5
done
echo "---"
cat "$OUT"