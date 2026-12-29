#!/usr/bin/env python3
"""Locate figure captions and image blocks in .cache/ddc.pdf."""
import pymupdf

doc = pymupdf.open(".cache/ddc.pdf")
for pno in range(len(doc)):
    p = doc[pno]
    for b in p.get_text("blocks"):
        x0, y0, x1, y1, txt = b[0], b[1], b[2], b[3], b[4]
        if txt.strip().startswith("Figure"):
            print(f"p{pno+1} CAP ({x0:.0f},{y0:.0f})-({x1:.0f},{y1:.0f}) {txt[:60]!r}")
    for im in p.get_image_info():
        bb = im["bbox"]
        print(f"p{pno+1} IMG ({bb[0]:.0f},{bb[1]:.0f})-({bb[2]:.0f},{bb[3]:.0f})")
    for d in p.get_drawings():
        r = d["rect"]
        if r.width > 60 and r.height > 30:
            print(f"p{pno+1} DRW ({r.x0:.0f},{r.y0:.0f})-({r.x1:.0f},{r.y1:.0f})")
print("page size:", doc[0].rect)