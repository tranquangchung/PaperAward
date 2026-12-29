#!/bin/bash
# List figanim claim dirs and whether they have a status file
cd "$(dirname "$0")/.." || exit 1
for d in .claims/figanim-*/; do
  id="${d%.claims/figanim-}"
  id="${id#.claims/figanim-}"
  if [ -f "$d/status" ]; then
    s=$(head -c 60 "$d/status")
    case "$s" in
      DONE*) continue ;;
      SKIP*) continue ;;
      *) echo "PENDING $d : $s" ;;
    esac
  else
    echo "NOSTATUS $d"
  fi
done
echo "scan-done"