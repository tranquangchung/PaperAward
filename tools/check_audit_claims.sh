#!/bin/bash
# List audit claim dirs that are NOT done (no status file or non-DONE status)
cd "$(dirname "$0")/.." || exit 1
for d in .claims/audit-*/; do
  [ -d "$d" ] || continue
  if [ ! -f "${d}status" ]; then
    echo "ACTIVE(no status): ${d}"
  else
    s=$(cat "${d}status" 2>/dev/null)
    case "$s" in
      DONE*) ;;
      *) echo "OPEN: ${d} -> ${s}" ;;
    esac
  fi
done