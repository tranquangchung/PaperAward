#!/bin/bash
# Usage: bash tools/snap_steps.sh <paper-id> <nsteps> [port]
# Snaps .cache/anim-test-p.html at every step into .cache/pa-<id>-s<i>.png
ID=$1; N=$2; P=${3:-8123}
cd "$(dirname "$0")/.." || exit 1
for i in $(seq 1 "$N"); do
  bash tools/snap.sh "http://localhost:$P/.cache/anim-test-p.html?js=/assets/anim/$ID.js&step=$i" ".cache/pa-$ID-s$i.png" 800
done