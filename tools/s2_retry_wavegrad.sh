#!/bin/bash
for i in $(seq 1 10); do
  code=$(curl -s -m 30 -o .cache/s2-wavegrad.json -w "%{http_code}" "https://api.semanticscholar.org/graph/v1/paper/arXiv:2009.00713?fields=paperId,citationCount")
  if [ "$code" != "429" ]; then echo "attempt $i code $code"; exit 0; fi
  echo "attempt $i: 429, sleeping 60s"
  sleep 60
done
exit 1
