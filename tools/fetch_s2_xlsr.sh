#!/bin/bash
# Retry Semantic Scholar for XLS-R citationCount until success or 20 attempts.
# Writes /tmp/s2-xlsr.json on success. Usage: bash tools/fetch_s2_xlsr.sh
OUT=/tmp/s2-xlsr.json
URL="https://api.semanticscholar.org/graph/v1/paper/arXiv:2111.09296?fields=citationCount,influentialCitationCount"
for i in $(seq 1 20); do
  sleep $((45 + RANDOM % 45))
  curl -s --max-time 30 "$URL" -o "$OUT.tmp"
  if grep -q '"citationCount"' "$OUT.tmp" 2>/dev/null; then
    mv "$OUT.tmp" "$OUT"
    echo "S2 success on attempt $i -> $OUT"
    cat "$OUT"
    exit 0
  fi
  echo "attempt $i failed: $(head -c 100 "$OUT.tmp" 2>/dev/null)"
done
echo "S2 gave up after 20 attempts"
exit 1