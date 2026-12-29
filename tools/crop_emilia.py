#!/usr/bin/env python3
"""Crop Emilia (2407.05361 v2) figures from .cache PDF into assets/figs/emilia-slt2024/."""
import os
import pymupdf

SRC = ".cache/figs/2407.05361/paper_v2.pdf"
OUT = "assets/figs/emilia-slt2024"

# name: (page index 0-based, clip rect in PDF points)
CROPS = {
    "fig1.png": (1, (105, 218, 565, 373)),   # p2: Emilia-Pipe pipeline overview
    "fig2.png": (2, (310, 415, 560, 540)),   # p3: duration statistics by language
    "fig3.png": (3, (310, 172, 565, 283)),   # p4: acoustic & semantic diversity panels
}

os.makedirs(OUT, exist_ok=True)
doc = pymupdf.open(SRC)
mat = pymupdf.Matrix(2.5, 2.5)
for name, (pno, rect) in CROPS.items():
    page = doc[pno]
    pix = page.get_pixmap(matrix=mat, clip=pymupdf.Rect(*rect))
    path = os.path.join(OUT, name)
    pix.save(path)
    print(name, pix.width, "x", pix.height, "->", path)
doc.close()