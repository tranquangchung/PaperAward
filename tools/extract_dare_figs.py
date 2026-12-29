#!/usr/bin/env python3
"""Extract Figures 1, 2, 3, 10 from the DARE paper PDF into assets/figs/dare-icml2024/."""
import os
import fitz  # pymupdf

PDF = ".cache/2311.03099.pdf"
OUT = "assets/figs/dare-icml2024"
WANT = ["Figure 1:", "Figure 2:", "Figure 3:", "Figure 10:"]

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
        clip = fitz.Rect(0, max(r.y0 - 6, 0), page.rect.x1, min(page.rect.y1, r.y1 + 340))
        pix = page.get_pixmap(matrix=fitz.Matrix(3, 3), clip=clip)
        name = w.rstrip(" :").replace(" ", "_")
        pix.save(os.path.join(OUT, name + ".png"))
        found[w] = (pno + 1, pix.width, pix.height)

for w in WANT:
    print(w, "->", found[w])