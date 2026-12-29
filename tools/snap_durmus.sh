#!/bin/bash
for i in 1 2 3 4 5; do
  bash tools/snap.sh "http://localhost:8791/.cache/anim-any.html?a=disagreements-tacl2022&step=$i" ".cache/durmus_s$i.png" 800
done