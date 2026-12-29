#!/bin/bash
# snapshot all MedCLIP animation scenes
cd "$(dirname "$0")/.." || exit 1
for i in 1 2 3 4 5 6; do
  bash tools/snap.sh "http://localhost:8791/.cache/anim-any.html?a=medclip-emnlp2022&step=$i" ".cache/med_s$i.png" 800 >/dev/null 2>&1
  echo "snapped step $i"
done