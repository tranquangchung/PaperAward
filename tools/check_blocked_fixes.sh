#!/bin/bash
# For papers with pending fixes, report whether their audit claim is DONE/free.
cd "$(dirname "$0")/.."
IDS="yolact tabddpm tinystories nlgeval dissectcwe determinstic-nat gslrm uniter swesmith neuralvoicepuppetry uma vl-rethinker pixart-sigma gkp webthinker sfc sana dalleval restem timeawarelm hnl3375"
for id in $IDS; do
  for d in .claims/audit-${id}*; do
    [ -d "$d" ] || continue
    if [ -f "$d/status.md" ]; then
      echo "$id: DONE-status $(stat -c %y "$d/status.md" | cut -c1-16)"
    else
      echo "$id: OPEN (mtime $(stat -c %y "$d" | cut -c1-16))"
    fi
  done
done
# hnl3375 was blocked by a foreign review claim
for d in .claims/*hnl3375*; do
  [ -d "$d" ] || continue
  if [ -f "$d/status.md" ]; then echo "hnl3375($d): DONE-status"; else echo "hnl3375($d): OPEN"; fi
done