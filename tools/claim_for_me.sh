#!/usr/bin/env bash
# Loop: ask claim_next for a paper, try to mkdir its claim dir; stop at first success.
cd /data/tranquangchung/workspace/My_App/PaperAward || exit 1
for i in $(seq 1 40); do
  path=$(python3 tools/claude_claim_next.py 2>/dev/null | tail -n 1)
  case "$path" in
    data/papers/*/*.json) ;;
    *) echo "NONE: $path"; exit 0 ;;
  esac
  id=$(basename "$path" .json)
  dir=".claims/review-$id"
  if mkdir "$dir" 2>/dev/null; then
    echo "CLAIMED: $path"
    exit 0
  fi
  # dir exists already; if peer finished (DONE status), claim script should skip it,
  # so just sleep briefly and ask for another
  sleep 2
done
echo "NONE: all 40 candidates busy"