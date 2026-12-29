#!/bin/bash
# Exit when the given PDF file size has been stable for STABLE_SECS.
f="${1:?usage: wait_pdf_stable.sh <file> [stable_secs]}"
stable="${2:-60}"
prev=""
held=0
while true; do
  cur=$(stat -c %s "$f" 2>/dev/null || echo 0)
  if [ "$cur" = "$prev" ]; then
    held=$((held + 5))
    if [ "$held" -ge "$stable" ]; then
      echo "STABLE size=$cur"
      exit 0
    fi
  else
    held=0
    prev="$cur"
  fi
  sleep 5
done