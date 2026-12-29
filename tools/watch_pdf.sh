#!/bin/bash
# Wait until .cache/figs/1312.6199/paper.pdf stops growing, then verify it opens.
f=.cache/figs/1312.6199/paper.pdf
prev=-1
stable=0
for i in $(seq 1 60); do
  cur=$(stat -c %s "$f" 2>/dev/null || echo 0)
  if [ "$cur" = "$prev" ] && [ "$cur" -gt 100000 ]; then
    stable=$((stable+1))
    if [ "$stable" -ge 3 ]; then echo "STABLE size=$cur"; exit 0; fi
  else
    stable=0
  fi
  prev=$cur
  sleep 10
done
echo "TIMEOUT size=$prev"
exit 1