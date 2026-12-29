#!/bin/bash
# Poll --check on the icl-function-classes JSON until it prints SAFE, then exit 0.
cd /data/tranquangchung/workspace/My_App/PaperAward || exit 1
for i in $(seq 1 80); do
  out=$(timeout 60 python3 tools/claude_review_next.py --check data/papers/ml/icl-function-classes-neurips2022.json 2>&1)
  if echo "$out" | grep -qi "safe"; then
    echo "SAFE at $(date -u '+%F %T') after $i polls"
    exit 0
  fi
  sleep 150
done
echo "TIMEOUT: still not SAFE after 80 polls"
exit 1