#!/bin/bash
# Fetch Semantic Scholar citationCount for ALBERT (1909.11942), retrying on 429.
for attempt in $(seq 1 30); do
  sleep $((60 + RANDOM % 60))
  resp=$(curl -s --max-time 30 "https://api.semanticscholar.org/graph/v1/paper/arXiv:1909.11942?fields=citationCount")
  if echo "$resp" | grep -q '"citationCount"'; then
    echo "$resp" > /tmp/s2_albert.json
    echo "SUCCESS on attempt $attempt: $resp"
    exit 0
  fi
  echo "attempt $attempt failed: $(echo "$resp" | head -c 80)"
done
echo "GAVE UP after 30 attempts"
exit 1