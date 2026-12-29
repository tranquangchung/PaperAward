#!/usr/bin/env python3
"""Crop one figure region from a PDF page at 2.5x; optionally update manifest clip.
Usage: python3 -I tools/figrecrop.py <pdf> <pno> <x0> <y0> <x1> <y1> <out.png> [manifest.json <fignum>]
"""
import json
import sys
import fitz

pdf, pno = sys.argv[1], int(sys.argv[2])
x0, y0, x1, y1 = [float(a) for a in sys.argv[3:7]]
out = sys.argv[7]
doc = fitz.open(pdf)
page = doc[pno - 1]
pix = page.get_pixmap(matrix=fitz.Matrix(2.5, 2.5), clip=fitz.Rect(x0, y0, x1, y1))
pix.save(out)
print(f"{out} {pix.width}x{pix.height}")

if len(sys.argv) > 8:
    man_path, fignum = sys.argv[8], int(sys.argv[9])
    with open(man_path) as fh:
        man = json.load(fh)
    for e in man:
        if e["number"] == fignum:
            e["clip"] = [x0, y0, x1, y1]
            e["page"] = pno
            e["width"] = pix.width
            e["height"] = pix.height
    man.sort(key=lambda e: e["number"])
    with open(man_path, "w") as fh:
        json.dump(man, fh, indent=2)
    print(f"manifest updated for figure {fignum}")