#!/bin/bash
# Watch .claims/fig-*/ for status changes; emit a line whenever the set of
# NO-STATUS claims changes or a known open claim gets a status file.
cd /data/tranquangchung/workspace/My_App/PaperAward || exit 1
prev="__init__"
for i in $(seq 1 38); do
  cur=$(for d in .claims/fig-*/; do [ -f "$d/status" ] || echo "$d"; done | sort | tr '\n' ' ')
  if [ "$cur" != "$prev" ]; then
    echo "CLAIMS-SET-CHANGED: [$prev] -> [$cur]"
    prev="$cur"
  fi
  for c in .claims/fig-conservative-q-learning-neurips2020 .claims/fig-depth-anything-v2-neurips2024; do
    if [ -f "$c/status" ] && [ ! -f "/tmp/watched_$c" ]; then
      echo "STATUS-LANDED: $c = $(cat "$c/status")"
      touch "/tmp/watched_$c"
    fi
  done
  sleep 45
done
echo "WATCHER-DONE"