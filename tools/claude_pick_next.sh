#!/bin/bash
# List SAFE review candidates that also have cached paper text.
cd /data/tranquangchung/workspace/My_App/PaperAward || exit 1
timeout 300 bash tools/claude_check_all.sh 2>/dev/null | grep '^SAFE' | while read -r _ f; do
  pid=$(basename "$f" .json)
  if [ -f ".cache/$pid.txt" ]; then
    echo "READY $f ($(wc -l < ".cache/$pid.txt") lines)"
  fi
done