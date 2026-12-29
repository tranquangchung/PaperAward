#!/bin/bash
# Papers with cached text but no claude review, across all domains.
cd /data/tranquangchung/workspace/My_App/PaperAward || exit 1
for d in speech nlp vision ml; do
  for f in "data/papers/$d"/*.json; do
    [ -e "$f" ] || continue
    pid=$(basename "$f" .json)
    if [ ! -f "data/reviews_claude/$pid.json" ] && [ -f ".cache/$pid.txt" ]; then
      echo "$d/$pid"
    fi
  done
done