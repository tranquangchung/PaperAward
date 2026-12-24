#!/usr/bin/env python3
"""Montage screenshots into one grid for review.

Usage: python3 -I tools/montage.py <out.png> <cols> <scale> <in1.png> [in2.png ...]
Crops each input to its animation card (x 150..1130, y 10..710), scales by
<scale>, and tiles into <cols> columns with 8px gaps on a dark background.
"""
import sys
from PIL import Image

out = sys.argv[1]
cols = int(sys.argv[2])
scale = float(sys.argv[3])
paths = sys.argv[4:]

BOX = (150, 10, 1130, 712)  # left, top, right, bottom of the card area
cells = []
for p in paths:
    im = Image.open(p).convert("RGB").crop(BOX)
    w, h = im.size
    cells.append(im.resize((int(w * scale), int(h * scale)), Image.LANCZOS))

cw, ch = cells[0].size
rows = (len(cells) + cols - 1) // cols
gap = 8
W = cols * cw + (cols + 1) * gap
H = rows * ch + (rows + 1) * gap
sheet = Image.new("RGB", (W, H), (20, 24, 30))
for i, c in enumerate(cells):
    r, col = divmod(i, cols)
    sheet.paste(c, (gap + col * (cw + gap), gap + r * (ch + gap)))
sheet.save(out)
print("wrote", out, sheet.size)