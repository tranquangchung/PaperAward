#!/bin/bash
# Retry Semantic Scholar for ContextNet (arXiv:2005.03191) citation count.
# Writes /tmp/s2_ctxnet.json on success.
OUT=/tmp/s2_ctxnet.json
for i in $(seq 1 30); do
  sleep $((60 + RANDOM % 60))
  curl -s --max-time 60 "https://api.semanticscholar.org/graph/v1/paper/arXiv:2005.03191?fields=citationCount,title" -o "$OUT.tmp"
  if grep -q '"citationCount"' "$OUT.tmp" 2>/dev/null; then
    mv "$OUT.tmp" "$OUT"
    echo "S2 success on attempt $i -> $OUT"
    exit 0
  fi
  echo "attempt $i failed: $(head -c 120 "$OUT.tmp" 2>/dev/null)"
done
echo "S2 gave up after 30 attempts"
exit 1