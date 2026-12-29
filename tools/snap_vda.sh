#!/bin/bash
for s in 1 2 3 4 5; do
  bash tools/snap.sh "http://localhost:8791/.cache/anim-any.html?a=video-depth-anything-cvpr2025&step=$s" ".cache/vda_s$s.png" 800
done