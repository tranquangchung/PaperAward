#!/bin/bash
# snapshot all 5 scenes of part-affinity-fields-cvpr2017
for i in 1 2 3 4 5; do
  bash tools/snap.sh "http://localhost:8791/.cache/anim-any.html?a=part-affinity-fields-cvpr2017&step=$i" ".cache/paf_s$i.png" 800 >/dev/null 2>&1
done
ls -la .cache/paf_s*.png