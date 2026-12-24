#!/bin/bash
# Fetch Semantic Scholar citationCount for ReAct (2210.03629), retrying on 429.
for attempt in $(seq 1 30); do
  sleep $((90 + RANDOM % 60))
  resp=$(curl -s --max-time 30 "https://api.semanticscholar.org/graph/v1/paper/arXiv:2210.03629?fields=citationCount")
  if echo "$resp" | grep -q '"citationCount"'; then
    echo "$resp" > /tmp/s2_react.json
    echo "SUCCESS on attempt $attempt: $resp"
    exit 0
  fi
  echo "attempt $attempt failed"
done
echo "GAVE UP after 30 attempts"
exit 1