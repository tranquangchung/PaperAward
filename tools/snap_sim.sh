#!/bin/bash
cd /data/tranquangchung/workspace/My_App/PaperAward
for i in 1 2 3 4 5; do
  bash tools/snap.sh "http://localhost:8791/.cache/anim-any.html?a=simulating-survey-distributions-naacl2025&step=$i" ".cache/sim_s$i.png" 800 >/dev/null 2>&1
done
echo snapped 5