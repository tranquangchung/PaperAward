#!/bin/bash
for i in 1 2 3 4 5; do
  bash tools/snap.sh "http://localhost:8791/.cache/anim-any.html?a=hallucinations-tacl2023&step=$i" ".cache/halluc_s$i.png" 800
done