#!/bin/bash
# copy PAL paper figures to assets with sequential names
set -e
S=.cache/figs/pal-icml2023
D=assets/figs/pal-icml2023
cp $S/fig1.png $D/fig1.png
cp $S/fig2.png $D/fig2.png
cp $S/fig5.png $D/fig3.png
cp $S/fig6.png $D/fig4.png
cp $S/fig7.png $D/fig5.png
cp $S/fig8.png $D/fig6.png
cp $S/fig9.png $D/fig7.png
ls -la $D