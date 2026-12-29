#!/usr/bin/env bash
for i in 1 2 3 4 5; do
  bash tools/snap.sh "http://localhost:8791/.cache/anim-any.html?a=lstm-syntax-tacl2016&step=$i" ".cache/lstm_s$i.png" 800
done