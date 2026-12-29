#!/bin/bash
# snap animation steps 1-5 for rgbd-rich-features-eccv2014
cd /data/tranquangchung/workspace/My_App/PaperAward || exit 1
for i in 1 2 3 4 5; do
  bash tools/snap.sh "http://localhost:8791/.cache/anim-any.html?a=rgbd-rich-features-eccv2014&step=$i" ".cache/rgbd_s$i.png" 800 || exit 1
done
echo SNAPPED