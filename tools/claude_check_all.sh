#!/bin/bash
# Check all free candidates for SAFE status; print only SAFE ones.
cd /data/tranquangchung/workspace/My_App/PaperAward || exit 1
for p in $(python3 tools/claude_scan_free.py); do
  out=$(python3 tools/claude_review_next.py --check "$p" 2>&1 | tail -n 1)
  case "$out" in
    SAFE*) echo "SAFE $p" ;;
  esac
done