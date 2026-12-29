#!/usr/bin/env python3
"""Print y-fraction bands of text rows in a figure PNG (for focus-rect checks)."""
import sys
from PIL import Image

img = Image.open(sys.argv[1]).convert("L")
w, h = img.size
px = img.load()
rows = []
for y in range(h):
    dark = sum(1 for x in range(w) if px[x, y] < 128)
    rows.append(dark / w)

bands = []
in_band = False
for y, frac in enumerate(rows):
    on = frac > 0.02
    if on and not in_band:
        start = y
        in_band = True
    elif not on and in_band:
        bands.append((start, y - 1))
        in_band = False
if in_band:
    bands.append((start, h - 1))

# merge bands separated by < 6 px (line spacing inside a text line)
merged = []
for b in bands:
    if merged and b[0] - merged[-1][1] < 6:
        merged[-1] = (merged[-1][0], b[1])
    else:
        merged.append(list(b))

print(f"size {w}x{h}")
for b in merged:
    print(f"y {b[0]:4d}-{b[1]:4d}  frac {b[0]/h:.3f}-{(b[1]+1)/h:.3f}")