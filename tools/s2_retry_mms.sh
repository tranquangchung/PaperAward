#!/bin/bash
# Retry Semantic Scholar citationCount for arXiv 2305.13516 (persistent 429s).
# Writes result to .cache/s2-mms-final.json; stops on first non-429.
cd /data/tranquangchung/workspace/My_App/PaperAward || exit 1
for i in 1 2 3 4 5 6 7 8 9 10; do
  code=$(curl -sS -m 30 'https://api.semanticscholar.org/graph/v1/paper/arXiv:2305.13516?fields=citationCount' -o .cache/s2-mms-final.json -w '%{http_code}')
  if [ "$code" != "429" ]; then
    echo "attempt $i: HTTP $code"
    exit 0
  fi
  echo "attempt $i: 429, sleeping 60s"
  sleep 60
done
echo "all attempts 429"
exit 1