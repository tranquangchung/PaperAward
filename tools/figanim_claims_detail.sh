#!/bin/bash
# Show contents + mtime of unfinished figanim claims
cd "$(dirname "$0")/.." || exit 1
for d in .claims/figanim-*/; do
  [ -f "$d/status" ] && continue
  echo "== $d"
  ls -A "$d" | head -8
  stat -c '%y' "$d" | cut -c1-16
done
echo done