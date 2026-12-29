#!/bin/bash
# snap the six scenes of sent2vec-naacl2018
for i in 1 2 3 4 5 6; do
  bash tools/snap.sh "http://localhost:8791/.cache/anim-any.html?a=sent2vec-naacl2018&step=$i" ".cache/sv_s$i.png" 800
done
echo snapped