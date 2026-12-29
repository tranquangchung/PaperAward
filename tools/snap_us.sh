#!/bin/bash
# Snap all scenes of universal-schema-naacl2013 for visual inspection.
cd "$(dirname "$0")/.." || exit 1
for n in 1 2 3 4 5 6; do
  bash tools/snap.sh "http://localhost:8791/.cache/anim-any.html?a=universal-schema-naacl2013&step=$n" ".cache/us_s$n.png" 800
  sleep 2
done
ls -la .cache/us_s*.png