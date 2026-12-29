#!/usr/bin/env python3
"""Manually crop Figure 1 (bar chart, right column of page 1) from the UPR PDF."""
import sys
import pymupdf as fitz

pdf, out = sys.argv[1], sys.argv[2]
doc = fitz.open(pdf)
page = doc[0]
W, H = page.rect.width, page.rect.height
print("page", W, H)
for b in page.get_text("blocks"):
    t = b[4].replace("\n", " ")[:70]
    if "Figure 1" in b[4] or "Top-20" in t or "Contriever" in t:
        print([round(v, 1) for v in b[:4]], "|", t)
# drawings in right column below y=400
gfx = [fitz.Rect(d["rect"]) for d in page.get_drawings()
       if d["rect"].x0 > W / 2 and d["rect"].width < W * 0.6]
gfx += [fitz.Rect(i["bbox"]) for i in page.get_image_info()
        if i["bbox"][0] > W / 2]
if gfx:
    r = fitz.Rect(gfx[0])
    for g in gfx[1:]:
        r |= g
    print("gfx union right col:", [round(v, 1) for v in r])