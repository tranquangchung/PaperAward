#!/usr/bin/env python3
"""Crop Figure 2 (worked input/output example, page 2) from the hnl1022 PDF."""
import pymupdf as fitz

pdf = fitz.open("assets/figs/see-emnlp2015/paper.pdf")
page = pdf[1]  # page 2
blocks = page.get_text("blocks")
cap = None
for b in blocks:
    if b[4].lstrip().startswith("Figure 2:"):
        cap = b
        break
assert cap is not None, "caption not found on page 2"
# the figure content is the block(s) directly above the caption: crop from
# the top of the earliest such block (left column only) down to the caption
top = min(b[1] for b in blocks if b[1] < cap[1] and b[0] < cap[2] and b[3] <= cap[1] + 2)
clip = fitz.Rect(70, top - 5, 530, cap[1] - 2)
pix = page.get_pixmap(matrix=fitz.Matrix(2, 2), clip=clip)
pix.save("assets/figs/see-emnlp2015/fig2.png")
print("clip", [round(v, 1) for v in clip], "->", pix.width, "x", pix.height)