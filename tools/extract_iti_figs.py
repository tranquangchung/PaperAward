#!/usr/bin/env python3
"""Extract Figures 3 (hero), 2, 4, 1 from ITI PDF into assets/figs/iti-neurips2023/."""
import os
import pymupdf

PDF = ".cache/2306.03341.pdf"
OUT = "assets/figs/iti-neurips2023"

os.makedirs(OUT, exist_ok=True)
doc = pymupdf.open(PDF)

# (name, page index 0-based, clip rect)
CLIPS = [
    ("Figure_3", 4, (150, 58, 462, 168)),    # method overview sketch, page 5 (hero)
    ("Figure_2", 3, (40, 60, 572, 251)),     # probe heatmap + KDE, page 4
    ("Figure_4", 6, (40, 60, 572, 241)),     # alpha/K sweep, page 7
    ("Figure_1", 0, (300, 432, 512, 606)),   # qualitative chat panels, page 1
]

for name, pno, (x0, y0, x1, y1) in CLIPS:
    page = doc[pno]
    clip = pymupdf.Rect(x0, y0, min(x1, page.rect.x1 - 20), y1)
    pix = page.get_pixmap(matrix=pymupdf.Matrix(3, 3), clip=clip)
    path = os.path.join(OUT, name + ".png")
    pix.save(path)
    print(name, "->", path, pix.width, "x", pix.height, os.path.getsize(path), "bytes")