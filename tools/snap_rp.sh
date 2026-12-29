#!/bin/bash
# Snap all roleplay-naacl2024 animation scenes for visual review.
cd "$(dirname "$0")/.." || exit 1
for i in 1 2 3 4 5; do
  bash tools/snap.sh "http://localhost:8791/.cache/anim-any.html?a=roleplay-naacl2024&step=$i" ".cache/rp_s$i.png" 800
done
echo "snapped 5 scenes"