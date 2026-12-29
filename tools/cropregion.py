#!/usr/bin/env python3
"""Crop an arbitrary rectangle of a PDF page to PNG.

Usage: python3 tools/cropregion.py <pdf> <page1based> <x0> <y0> <x1> <y1> <out.png> [zoom]
Coords in PDF points (top-left origin). Zoom default 2.5.
"""
import sys
import pymupdf

pdf, page, x0, y0, x1, y1, out = sys.argv[1:8]
zoom = float(sys.argv[8]) if len(sys.argv) > 8 else 2.5
doc = pymupdf.open(pdf)
p = doc[int(page) - 1]
clip = pymupdf.Rect(float(x0), float(y0), float(x1), float(y1))
pix = p.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), clip=clip)
pix.save(out)
print(f"wrote {out} {pix.width}x{pix.height}")