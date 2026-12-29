#!/usr/bin/env python3
"""Extract Figures 1-3 from the MDD paper PDF into assets/figs/hml3165/."""
import os
import fitz  # pymupdf

PDF = ".cache/hml3165/paper.pdf"
OUT = "assets/figs/hml3165"
WANT = ["Figure 1.", "Figure 2.", "Figure 3."]

os.makedirs(OUT, exist_ok=True)
doc = fitz.open(PDF)
found = {w: None for w in WANT}

for pno in range(len(doc)):
    page = doc[pno]
    for w in WANT:
        if found[w] is not None:
            continue
        rects = page.search_for(w)
        if not rects:
            continue
        r = rects[0]
        clip = fitz.Rect(0, max(r.y0 - 320, 0), page.rect.x1, min(page.rect.y1, r.y1 + 14))
        pix = page.get_pixmap(matrix=fitz.Matrix(3, 3), clip=clip)
        name = w.rstrip(" .").replace(" ", "_")
        pix.save(os.path.join(OUT, name + ".png"))
        found[w] = (pno + 1, pix.width, pix.height)

for w in WANT:
    print(w, "->", found[w])