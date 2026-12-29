#!/bin/bash
# snap the six scenes of rocketqa-naacl2021
for i in 1 2 3 4 5 6; do
  bash tools/snap.sh "http://localhost:8791/.cache/anim-any.html?a=rocketqa-naacl2021&step=$i" ".cache/rq_s$i.png" 800
done
echo snapped