#!/bin/bash
# List paper JSONs with no review claim dir, not modified in last 3h.
cd "$(dirname "$0")/.." || exit 1
for f in data/papers/*/*.json; do
  id=$(basename "$f" .json)
  [ -e ".claims/review-$id" ] && continue
  age=$(( $(date +%s) - $(stat -c %Y "$f") ))
  [ "$age" -lt 10800 ] && continue
  echo "$f"
done