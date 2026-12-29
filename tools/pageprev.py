#!/usr/bin/env python3
"""Render whole PDF pages to low-zoom PNGs for eyeballing crop boxes.
Usage: python3 -I tools/pageprev.py <pdf> <outdir> <pno> [<pno>...]
"""
import sys
import fitz

pdf, outdir = sys.argv[1], sys.argv[2]
doc = fitz.open(pdf)
for pno in [int(a) for a in sys.argv[3:]]:
    pix = doc[pno - 1].get_pixmap(matrix=fitz.Matrix(1.5, 1.5))
    pix.save(f"{outdir}/prev-p{pno}.png")
    print(f"prev-p{pno}.png {pix.width}x{pix.height}")