#!/usr/bin/env bash
# Filter a scan output file (lines: "<date> <time> <path>") down to candidates
# with no claim dir (figanim-/fig-/review-) and no existing review log.
set -u
f=${1:?scan file}
n=${2:-25}
claims=$(ls .claims/ 2>/dev/null)
logs=$(ls data/reviews_claude/ 2>/dev/null | sed 's/\.json$//')
count=0
while read -r d t path rest; do
  id=$(basename "$path" .json)
  if grep -qxF "figanim-$id" <<<"$claims"; then continue; fi
  if grep -qxF "fig-$id" <<<"$claims"; then continue; fi
  if grep -qxF "review-$id" <<<"$claims"; then continue; fi
  if grep -qxF "$id" <<<"$logs"; then continue; fi
  echo "$d $t $path"
  count=$((count+1))
  [ "$count" -ge "$n" ] && break
done < "$f"
exit 0