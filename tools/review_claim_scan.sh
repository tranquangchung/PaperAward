#!/bin/bash
# Atomic scan+claim: run claude_review_next.py, immediately mkdir the claim,
# retry up to 3 times on peer holds. Prints CLAIMED <path> on success.
cd /data/tranquangchung/workspace/My_App/PaperAward || exit 1
for i in 1 2 3; do
  OUT=$(timeout 570 python3 tools/claude_review_next.py 2>/dev/null | grep -m1 'data/papers/')
  if [ -z "$OUT" ]; then
    echo "NO_RESULT iteration $i"
    continue
  fi
  ID=$(basename "$OUT" .json)
  if mkdir ".claims/review-$ID" 2>/dev/null; then
    echo "CLAIMED $OUT"
    exit 0
  fi
  if [ -f ".claims/review-$ID/status" ]; then
    echo "CLOSED $OUT"
  else
    echo "HELD $OUT"
  fi
done
echo "ALL_HELD"
exit 1