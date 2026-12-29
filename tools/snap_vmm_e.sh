#!/bin/bash
cd /data/tranquangchung/workspace/My_App/PaperAward
for i in 1 2 3 4 5; do
  bash tools/snap.sh "http://localhost:8791/.cache/anim-any.html?a=video-mme-cvpr2025&step=$i" ".cache/vmm_e_s$i.png" 800
done