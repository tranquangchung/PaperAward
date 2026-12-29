#!/bin/bash
# Retry S2 query for StyleTTS 2 (arXiv:2306.07691) up to 10 times, 60s apart.
cd /data/tranquangchung/workspace/My_App/PaperAward || exit 1
for i in $(seq 1 10); do
  out=$(curl -s --max-time 30 'https://api.semanticscholar.org/graph/v1/paper/arXiv:2306.07691?fields=citationCount,venue,year,externalIds')
  if ! echo "$out" | grep -q 'Too Many Requests'; then
    echo "$out" > .cache/s2-styletts2.json
    echo "OK on attempt $i"
    exit 0
  fi
  sleep 60
done
echo "FAILED after 10 attempts"
exit 1