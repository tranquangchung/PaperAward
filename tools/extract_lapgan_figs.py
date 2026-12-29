#!/usr/bin/env python3
"""Extract Figures 1, 2, 6 (vector diagrams) from LAPGAN PDF into assets/figs/lapgan-nips2015/."""
import os
import fitz  # pymupdf

PDF = ".cache/1506.05751.pdf"
OUT = "assets/figs/lapgan-nips2015"

os.makedirs(OUT, exist_ok=True)
doc = fitz.open(PDF)

# (name, page index 0-based, clip rect as fractions of page, y-range in points)
CLIPS = [
    ("Figure_1", 2, 572, 683),   # sampling procedure diagram, page 3
    ("Figure_2", 3, 50, 229),    # training procedure diagram, page 4
    ("Figure_6", 8, 55, 187),    # human eval curves + UI, page 9
]

for name, pno, y0, y1 in CLIPS:
    page = doc[pno]
    clip = fitz.Rect(40, y0, page.rect.x1 - 40, y1)
    pix = page.get_pixmap(matrix=fitz.Matrix(3, 3), clip=clip)
    path = os.path.join(OUT, name + ".png")
    pix.save(path)
    print(name, "->", path, pix.width, "x", pix.height, os.path.getsize(path), "bytes")