#!/usr/bin/env python3
"""Crop figures for martinez-iccv2017 (3d-pose-baseline, arXiv 1705.03098)."""
from PIL import Image
import os

SRC = ".cache/figs/1705.03098"
DST = "assets/figs/martinez-iccv2017"
os.makedirs(DST, exist_ok=True)

# (page, left, top, right, bottom, out) — coords in 1275x1650 px @150dpi
CROPS = [
    ("page3.png", 90, 165, 1200, 490, "fig1.png"),   # network diagram + caption
    ("page7.png", 90, 135, 1200, 580, "fig2.png"),   # H3.6M qualitative + caption
    ("page8.png", 90, 130, 1200, 650, "fig3.png"),   # MPII in-the-wild + caption
]

for page, l, t, r, b, out in CROPS:
    im = Image.open(os.path.join(SRC, page))
    im.crop((l, t, r, b)).save(os.path.join(DST, out))
    print(out, r - l, b - t)