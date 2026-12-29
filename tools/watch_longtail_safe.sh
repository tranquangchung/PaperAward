#!/bin/bash
# Poll until the peer audit claim on long-tail-logit-adjustment-iclr2021 closes.
cd /data/tranquangchung/workspace/My_App/PaperAward || exit 1
for i in $(seq 1 30); do
  out=$(timeout 60 python3 tools/claude_review_next.py --check data/papers/ml/long-tail-logit-adjustment-iclr2021.json 2>&1)
  case "$out" in
    UNSAFE*) : ;;
    *) echo "SAFE_DETECTED after $i polls"; echo "$out" | tail -3; exit 0 ;;
  esac
  sleep 100
done
echo "STILL_UNSAFE_AFTER_50MIN"
exit 2