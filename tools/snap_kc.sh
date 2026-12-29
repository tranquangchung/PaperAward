#!/bin/bash
# snap all six scenes of knowledge-conflicts-emnlp2024 at 800px width
for i in 1 2 3 4 5 6; do
  bash tools/snap.sh "http://localhost:8791/.cache/anim-any.html?a=knowledge-conflicts-emnlp2024&step=$i" ".cache/kc_s$i.png" 800
done