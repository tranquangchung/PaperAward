#!/usr/bin/env bash
# Retry S2 for ReAct citation count via title-match endpoint, then arXiv-id endpoint.
# Writes /tmp/s2_react.json on success; prints progress to stdout.
for attempt in $(seq 1 8); do
  sleep 75
  resp=$(curl -s --max-time 25 "https://api.semanticscholar.org/graph/v1/paper/search/match?query=ReAct:+Synergizing+Reasoning+and+Acting+in+Language+Models&fields=title,citationCount,externalIds")
  if echo "$resp" | grep -q '"citationCount"'; then
    echo "$resp" > /tmp/s2_react.json
    echo "attempt $attempt SUCCESS"
    echo "$resp" | head -c 400
    exit 0
  fi
  echo "attempt $attempt match failed: $(echo "$resp" | head -c 80)"
  resp2=$(curl -s --max-time 25 "https://api.semanticscholar.org/graph/v1/paper/arXiv:2210.03629?fields=citationCount,title")
  if echo "$resp2" | grep -q '"citationCount"'; then
    echo "$resp2" > /tmp/s2_react.json
    echo "attempt $attempt SUCCESS (arxiv endpoint)"
    echo "$resp2" | head -c 400
    exit 0
  fi
  echo "attempt $attempt arxiv fallback failed: $(echo "$resp2" | head -c 80)"
done
echo "ALL ATTEMPTS FAILED"
exit 1