#!/bin/bash
# Run claude_review_next.py --check on each candidate file given as args.
cd /data/tranquangchung/workspace/My_App/PaperAward || exit 1
for f in "$@"; do
  echo "== $f"
  timeout 20 python3 -I tools/claude_review_next.py --check "$f" 2>&1 | tail -1
done