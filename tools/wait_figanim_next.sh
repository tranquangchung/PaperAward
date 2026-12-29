#!/bin/bash
# Poll tools/figanim.py next until a paper id appears, then print it and exit.
cd /data/tranquangchung/workspace/My_App/PaperAward || exit 1
while true; do
  out=$(timeout 570 python3 tools/figanim.py next 2>/dev/null | tail -n 1)
  if [ -n "$out" ] && [ "$out" != "NONE" ]; then
    echo "$out"
    exit 0
  fi
  sleep 180
done