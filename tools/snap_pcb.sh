for i in 1 2 3 4 5 6; do
  bash tools/snap.sh "http://localhost:8791/.cache/anim-any.html?a=refined-part-pooling-eccv2018&step=$i" ".cache/pcb_s$i.png" 800
done