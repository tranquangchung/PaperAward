#!/usr/bin/env python3
"""Render whole pages of a cached arXiv PDF so figure clips can be chosen.

Usage: python3 tools/figpage.py <arxiv-id> <page[,page...]>
Writes .cache/figs/<arxiv-id>/page<N>.png (2x) and prints each page's text
blocks with their rects, so exact clip coordinates can be read off.
"""
import os, sys
import pymupdf as fitz

aid, pages = sys.argv[1], [int(p) for p in sys.argv[2].split(",")]
out = os.path.join(os.path.dirname(__file__), "..", ".cache", "figs", aid)
doc = fitz.open(os.path.join(out, "paper.pdf"))
for n in pages:
    page = doc[n - 1]
    pix = page.get_pixmap(matrix=fitz.Matrix(2, 2))
    fn = os.path.join(out, f"page{n}.png")
    pix.save(fn)
    print(f"--- page {n} ({pix.width}x{pix.height}) -> {fn}")
    for b in page.get_text("blocks"):
        if b[6] == 0 and b[4].strip():
            print(f"[{b[0]:.0f},{b[1]:.0f},{b[2]:.0f},{b[3]:.0f}] {b[4].strip()[:70]!r}")
    rects = [fitz.Rect(d["rect"]) for d in page.get_drawings()]
    rects += [fitz.Rect(i["bbox"]) for i in page.get_image_info()]
    rects = [r for r in rects if r.width > 1 or r.height > 1]
    u = rects[0]
    for r in rects[1:]:
        u |= r
    print(f"union of {len(rects)} drawings/images: [{u.x0:.0f},{u.y0:.0f},{u.x1:.0f},{u.y1:.0f}]")
    for r in sorted(rects, key=lambda r: r.y0):
        print(f"  gfx [{r.x0:.0f},{r.y0:.0f},{r.x1:.0f},{r.y1:.0f}]")