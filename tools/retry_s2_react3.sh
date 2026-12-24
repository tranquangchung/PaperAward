#!/usr/bin/env bash
# Extended S2 retry for ReAct citation count: 15 attempts x 8 min (~2h).
for attempt in $(seq 1 15); do
  sleep 480
  resp=$(curl -s --max-time 25 "https://api.semanticscholar.org/graph/v1/paper/arXiv:2210.03629?fields=citationCount,title")
  if echo "$resp" | grep -q '"citationCount"'; then
    echo "$resp" > /tmp/s2_react.json
    echo "attempt $attempt SUCCESS: $resp"
    exit 0
  fi
  echo "attempt $attempt failed: $(echo "$resp" | head -c 60)"
done
echo "ALL ATTEMPTS FAILED"
exit 1