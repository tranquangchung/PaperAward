#!/usr/bin/env python3
"""Second-pass re-crop for fig1/fig2/fig3: render clean clips from PDF."""
import pymupdf

SRC = ".cache/figs/1802.09477"
doc = pymupdf.open(f"{SRC}/paper.pdf")

# (fig, page_index, clip_x0, clip_x1)
JOBS = [
    ("fig1.png", 2, 300, 552),
    ("fig2.png", 3, 55, 300),
    ("fig3.png", 4, 300, 552),
]
for name, pi, x0, x1 in JOBS:
    page = doc[pi]
    tag = name.split(".")[0] + " " + name[3] + "."
    cap = page.search_for("Figure " + name[3] + ".")[0]
    clip = pymupdf.Rect(x0, 64, x1, cap.y0 - 2)
    pix = page.get_pixmap(matrix=pymupdf.Matrix(4, 4), clip=clip)
    pix.save(f"{SRC}/{name}")
    print(name, cap, "->", pix.width, "x", pix.height)