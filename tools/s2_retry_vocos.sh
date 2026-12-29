#!/bin/bash
# Fetch Semantic Scholar citation count for Vocos (2306.00814), retrying on 429.
for i in 1 2 3 4 5 6 7 8 9 10; do
  code=$(curl -s -o .cache/s2-vocos.json -w "%{http_code}" \
    "https://api.semanticscholar.org/graph/v1/paper/arXiv:2306.00814?fields=paperId,citationCount")
  echo "attempt $i: $code"
  if [ "$code" = "200" ]; then cat .cache/s2-vocos.json; echo; exit 0; fi
  sleep 60
done
echo "FAILED after 10 attempts"
exit 1