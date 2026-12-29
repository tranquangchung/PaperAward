#!/usr/bin/env python3
"""Dump text-block bboxes and the union bbox of images+drawings in a y-band.
Usage: figmap.py <pdf> <pno> [<y0> <y1>]   (band optional; omit for text dump only)"""
import sys
import fitz

doc = fitz.open(sys.argv[1])
pno = int(sys.argv[2])
page = doc[pno - 1]
print(f"=== page {pno} rect={page.rect} ===")
d = page.get_text("dict")
for b in d["blocks"]:
    if b["type"] == 1:
        print(f"IMG {[round(v, 1) for v in b['bbox']]}")
    else:
        txt = " ".join(s["text"] for ln in b["lines"] for s in ln["spans"])[:64]
        print(f"TXT {[round(v, 1) for v in b['bbox']]} {txt!r}")
if len(sys.argv) > 4:
    y0, y1 = float(sys.argv[3]), float(sys.argv[4])
    xs0, ys0, xs1, ys1 = 1e9, 1e9, -1e9, -1e9
    n = 0
    for dr in page.get_drawings():
        r = dr["rect"]
        cy = (r.y0 + r.y1) / 2
        if y0 <= cy <= y1:
            n += 1
            xs0, ys0 = min(xs0, r.x0), min(ys0, r.y0)
            xs1, ys1 = max(xs1, r.x1), max(ys1, r.y1)
    for b in d["blocks"]:
        if b["type"] == 1:
            r = fitz.Rect(b["bbox"])
            cy = (r.y0 + r.y1) / 2
            if y0 <= cy <= y1:
                n += 1
                xs0, ys0 = min(xs0, r.x0), min(ys0, r.y0)
                xs1, ys1 = max(xs1, r.x1), max(ys1, r.y1)
    print(f"BAND [{y0},{y1}] union={[round(v, 1) for v in (xs0, ys0, xs1, ys1)]} n={n}")