#!/usr/bin/env bash
# Watch for actionable review events: new scanner candidate or unblocked paper.
# Exits 0 on the first actionable event; caller re-arms.
cd /data/tranquangchung/workspace/My_App/PaperAward || exit 1
BLOCKED="data/papers/nlp/nlg-eval-metrics-emnlp2017.json data/papers/nlp/dissect-cwe-2018.json"
prev_unblocked=""
while true; do
  out=$(timeout 300 python3 tools/claude_review_next.py 2>/dev/null)
  if [ -n "$out" ] && [ "$out" != "NONE" ]; then
    echo "CANDIDATE: $out"
    exit 0
  fi
  cur_unblocked=""
  for f in $BLOCKED; do
    res=$(python3 tools/claude_review_next.py --check "$f" 2>&1)
    if echo "$res" | grep -q "SAFE" && ! echo "$res" | grep -q "UNSAFE"; then
      cur_unblocked="$cur_unblocked $f"
    fi
  done
  if [ "$cur_unblocked" != "$prev_unblocked" ] && [ -n "$cur_unblocked" ]; then
    echo "UNBLOCKED:$cur_unblocked"
    exit 0
  fi
  prev_unblocked="$cur_unblocked"
  sleep 60
done