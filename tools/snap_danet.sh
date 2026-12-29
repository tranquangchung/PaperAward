#!/bin/bash
# snapshot all 5 DANet animation scenes
for i in 1 2 3 4 5; do
  bash tools/snap.sh "http://localhost:8791/.cache/anim-any.html?a=dual-attention-network-cvpr2019&step=$i" ".cache/danet_s$i.png" 800
done