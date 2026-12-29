#!/usr/bin/env python3
"""Print dark-row bands in a column of a figure PNG (for focus-box alignment)."""
import sys
from PIL import Image

img = Image.open(sys.argv[1]).convert("L")
w, h = img.size
x0 = int(float(sys.argv[2]) * w)
x1 = int(float(sys.argv[3]) * w)
y0 = int(float(sys.argv[4]) * h)
y1 = int(float(sys.argv[5]) * h)
px = img.load()
rows = []
for y in range(y0, y1):
    dark = 0
    for x in range(x0, x1):
        if px[x, y] < 175:
            dark += 1
    rows.append(dark > 2)
bands = []
start = None
for i, d in enumerate(rows):
    if d and start is None:
        start = i
    elif not d and start is not None:
        bands.append((start, i - 1))
        start = None
if start is not None:
    bands.append((start, len(rows) - 1))
for a, b in bands:
    print(f"y {y0+a}/{h} = {round((y0+a)/h,4)} .. {y0+b}/{h} = {round((y0+b)/h,4)}")