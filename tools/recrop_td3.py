#!/usr/bin/env python3
"""Re-crop TD3 figure PNGs: trim bleed-in text, fix fig2."""
import pymupdf
from PIL import Image

SRC = ".cache/figs/1802.09477"

# PIL crops: (file, box) - trim headers/left-text/top-bleed
CROPS = [
    ("fig1.png", (395, 28, 953, 315)),   # drop left body text + page header
    ("fig3.png", (395, 28, 953, 315)),
    ("fig5.png", (0, 42, 1380, 611)),    # drop page header
    ("fig6.png", (0, 100, 1236, 404)),   # drop page header + section heading
    ("fig7.png", (0, 0, 1236, 357)),     # check first; trim later if needed
    ("fig8.png", (0, 58, 1236, 357)),    # drop body text at top
]
for name, box in CROPS:
    im = Image.open(f"{SRC}/{name}")
    im.crop(box).save(f"{SRC}/{name}")
    print(name, "->", im.crop(box).size)

# fig2: re-render from PDF (page 4 = index 3); clip between figure top and caption
doc = pymupdf.open(f"{SRC}/paper.pdf")
page = doc[3]
cap = page.search_for("Figure 2.")[0]
clip = pymupdf.Rect(55, 50, 300, cap.y0 - 2)
pix = page.get_pixmap(matrix=pymupdf.Matrix(4, 4), clip=clip)
pix.save(f"{SRC}/fig2.png")
print("fig2.png ->", pix.width, "x", pix.height)