#!/usr/bin/env bash
# Retry Semantic Scholar until the paper JSON contains citationCount.
# Usage: bash tools/s2_retry.sh <arxiv-id> <out-json> [tries]
AID="$1"; OUT="$2"; N="${3:-12}"
for i in $(seq 1 "$N"); do
  curl -s "https://api.semanticscholar.org/graph/v1/paper/arXiv:${AID}?fields=citationCount,paperId,title" -o "$OUT"
  if grep -q '"citationCount"' "$OUT"; then
    echo "S2 OK after $i tries"
    head -c 200 "$OUT"
    exit 0
  fi
  sleep 30
done
echo "S2 still failing after $N tries"
exit 1