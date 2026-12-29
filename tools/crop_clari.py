#!/usr/bin/env python3
"""Crop ClariNet (1807.07281) figures from .cache PDF into assets/figs/clarinet-iclr2019/."""
import os
import fitz

SRC = ".cache/figs/1807.07281/paper.pdf"
OUT = "assets/figs/clarinet-iclr2019"

# name: (page index 0-based, clip rect in PDF points)
CROPS = {
    "fig1.png": (5, (140, 62, 472, 172)),   # p6: two sigma histograms
    "fig2.png": (6, (88, 58, 516, 238)),    # p7: (a)(b)(c) architecture panels
    "fig3.png": (11, (88, 178, 516, 570)),  # p12: 6 NLL panels only
    "fig4.png": (12, (88, 138, 516, 380)),  # p13: 4 sigma histogram panels only
}

os.makedirs(OUT, exist_ok=True)
doc = fitz.open(SRC)
mat = fitz.Matrix(2.5, 2.5)
for name, (pno, rect) in CROPS.items():
    page = doc[pno]
    pix = page.get_pixmap(matrix=mat, clip=fitz.Rect(*rect))
    path = os.path.join(OUT, name)
    pix.save(path)
    print(name, pix.width, "x", pix.height, "->", path)
doc.close()