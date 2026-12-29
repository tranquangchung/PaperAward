#!/bin/bash
# Retry S2 venue query for Vocos (paperId) up to 10 times, 60s apart.
cd /data/tranquangchung/workspace/My_App/PaperAward || exit 1
for i in $(seq 1 10); do
  out=$(curl -s --max-time 30 'https://api.semanticscholar.org/graph/v1/paper/9dfd2248d66f7227eb8a2b5d29064acf66174c9a?fields=venue,publicationVenue,year')
  if ! echo "$out" | grep -q 'Too Many Requests'; then
    echo "$out" > .cache/s2-vocos-venue.json
    echo "OK on attempt $i"
    exit 0
  fi
  sleep 60
done
echo "FAILED after 10 attempts"
exit 1