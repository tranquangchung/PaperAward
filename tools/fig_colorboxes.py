#!/usr/bin/env python3
"""Print normalized bounding boxes of pixels matching a color, within a region.

Usage: python3 tools/fig_colorboxes.py <img> <#rrggbb> [tol] [x0 y0 x1 y1 as 0..100 ints]
Region defaults to the whole image. Prints one line per connected-ish band:
overall bbox plus per-row/col extent summary.
"""
import sys
from PIL import Image

img = Image.open(sys.argv[1]).convert("RGB")
W, H = img.size
target = tuple(int(sys.argv[2][i:i+2], 16) for i in (0, 2, 4))
tol = int(sys.argv[3]) if len(sys.argv) > 3 else 40
if len(sys.argv) >= 8:
    rx0, ry0, rx1, ry1 = (int(v) / 100 for v in sys.argv[4:8])
else:
    rx0, ry0, rx1, ry1 = 0.0, 0.0, 1.0, 1.0
px = img.load()
x0i, x1i = int(rx0 * W), int(rx1 * W)
y0i, y1i = int(ry0 * H), int(ry1 * H)
minx, miny, maxx, maxy = W, H, -1, -1
count = 0
for y in range(y0i, y1i):
    for x in range(x0i, x1i):
        r, g, b = px[x, y]
        if abs(r - target[0]) <= tol and abs(g - target[1]) <= tol and abs(b - target[2]) <= tol:
            count += 1
            if x < minx: minx = x
            if x > maxx: maxx = x
            if y < miny: miny = y
            if y > maxy: maxy = y
if count == 0:
    print("no pixels matched")
else:
    print(f"matches={count} bbox_px=({minx},{miny},{maxx},{maxy})")
    print(f"bbox_norm=({minx/W:.3f},{miny/H:.3f},{(maxx+1)/W:.3f},{(maxy+1)/H:.3f})")