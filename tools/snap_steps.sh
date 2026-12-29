#!/bin/bash
# Usage: bash tools/snap_steps.sh <page-url-without-step> <out-prefix> <n-steps> [height]
# Snapshots ?step=1..N of an animation test page.
PAGE="$1"; PREFIX="$2"; N="${3:-6}"; H="${4:-800}"
if [[ "$PAGE" == *"?"* ]]; then SEP="&"; else SEP="?"; fi
for i in $(seq 1 "$N"); do
  bash tools/snap.sh "${PAGE}${SEP}step=${i}" ".cache/${PREFIX}-step${i}.png" "$H"
done