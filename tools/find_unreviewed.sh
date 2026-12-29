#!/bin/bash
# Find paper JSONs with no claim dir and no review JSON
cd "$(dirname "$0")/.." || exit 1
for f in data/papers/*/*.json; do
  pid=$(basename "$f" .json)
  [ -d ".claims/review-$pid" ] && continue
  [ -f "data/reviews_claude/$pid.json" ] && continue
  echo "$f"
done