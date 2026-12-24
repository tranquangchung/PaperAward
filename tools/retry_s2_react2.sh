#!/usr/bin/env bash
# Long-interval S2 retry for ReAct citation count (rate-limit window may be long).
for attempt in $(seq 1 6); do
  sleep 300
  resp=$(curl -s --max-time 25 "https://api.semanticscholar.org/graph/v1/paper/arXiv:2210.03629?fields=citationCount,title")
  if echo "$resp" | grep -q '"citationCount"'; then
    echo "$resp" > /tmp/s2_react.json
    echo "attempt $attempt SUCCESS"
    echo "$resp" | head -c 400
    exit 0
  fi
  echo "attempt $attempt failed: $(echo "$resp" | head -c 80)"
  sleep 60
  resp2=$(curl -s --max-time 25 "https://api.semanticscholar.org/graph/v1/paper/search?query=ReAct+Synergizing+Reasoning+Acting+Language+Models&fields=title,citationCount&limit=5")
  if echo "$resp2" | grep -q '"citationCount"'; then
    echo "$resp2" > /tmp/s2_react_search.json
    echo "attempt $attempt search-SUCCESS"
    echo "$resp2" | head -c 500
    exit 0
  fi
  echo "attempt $attempt search failed: $(echo "$resp2" | head -c 80)"
done
echo "ALL ATTEMPTS FAILED"
exit 1