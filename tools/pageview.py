#!/usr/bin/env python3
"""Render a cached paper PDF page (and optionally a clip) to PNG for layout checks.
Usage: python3 tools/pageview.py .cache/figs/<id>/paper.pdf <page-1-based> [out.png] [zoom] [x0 y0 x1 y1]
"""
import sys
import pymupdf as fitz

pdf, page_no = sys.argv[1], int(sys.argv[2])
out = sys.argv[3] if len(sys.argv) > 3 else ".cache/pageview.png"
zoom = float(sys.argv[4]) if len(sys.argv) > 4 else 1.5
doc = fitz.open(pdf)
page = doc[page_no - 1]
clip = None
if len(sys.argv) >= 9:
    x0, y0, x1, y1 = [float(v) for v in sys.argv[5:9]]
    clip = fitz.Rect(x0, y0, x1, y1)
pix = page.get_pixmap(matrix=fitz.Matrix(zoom, zoom), clip=clip)
pix.save(out)
print("saved", out, pix.width, "x", pix.height, "page rect", page.rect)