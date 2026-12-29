#!/usr/bin/env python3
"""Find dark-text row/column bands in a figure image (for figanim focus boxes).

Usage: python3 tools/fig_textbands.py <img> <x0> <x1>   (x in 0..1 fractions)
Prints horizontal text bands [y0,y1] (fractions) for the given x range,
and for each band its x extent.
"""
import sys
from PIL import Image

img = Image.open(sys.argv[1]).convert("RGB")
W, H = img.size
x0, x1 = float(sys.argv[2]), float(sys.argv[3])
px = img.load()
xa, xb = int(x0 * W), int(x1 * W)

def dark(x, y):
    r, g, b = px[x, y]
    return r < 110 and g < 110 and b < 110

rows = []
for y in range(H):
    n = sum(1 for x in range(xa, xb, 2) if dark(x, y))
    rows.append(n)

bands = []
in_band = False
for y, n in enumerate(rows):
    if n >= 2 and not in_band:
        start = y
        in_band = True
    elif n < 2 and in_band:
        if y - start >= 4:
            bands.append((start, y))
        in_band = False
if in_band:
    bands.append((start, H))

for (ya, yb) in bands:
    xs = [x for x in range(xa, xb, 2) if any(dark(x, y) for y in range(ya, yb, 2))]
    if xs:
        print(f"y [{ya/H:.3f}, {yb/H:.3f}]  x [{min(xs)/W:.3f}, {max(xs)/W:.3f}]")