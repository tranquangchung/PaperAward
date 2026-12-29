#!/usr/bin/env bash
# snap all KEPLER animation scenes
cd "$(dirname "$0")/.."
for i in 1 2 3 4 5; do
  bash tools/snap.sh "http://localhost:8791/.cache/anim-any.html?a=kepler-tacl2021&step=$i" ".cache/kepler_s$i.png" 800
done