#!/usr/bin/env bash
# Retry Semantic Scholar for StyleTTS 2 citation count. 15 attempts x 120s.
cd /data/tranquangchung/workspace/My_App/PaperAward || exit 1
URL='https://api.semanticscholar.org/graph/v1/paper/arXiv:2306.07691?fields=citationCount,venue,year,externalIds'
OUT='.cache/s2-styletts2.json'
i=1
while [ $i -le 15 ]; do
  code=$(curl -s -o "$OUT" -w '%{http_code}' "$URL")
  if [ "$code" = "200" ]; then
    echo "attempt $i: OK"
    exit 0
  fi
  echo "attempt $i: HTTP $code"
  i=$((i+1))
  sleep 120
done
exit 1