#!/usr/bin/env python3
"""Clip an explicit rectangle from a PDF page (figure + caption included).
Usage: python3 -I tools/fig_crop.py <pdf> <page(1-based)> <out.png> <x0> <y0> <x1> <y1> [zoom]
All coords in PDF points; auto-trims surrounding whitespace."""
import sys
import fitz
import numpy as np
from PIL import Image

pdf, page_no, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
x0, y0, x1, y1 = (float(v) for v in sys.argv[4:8])
zoom = float(sys.argv[8]) if len(sys.argv) > 8 else 2.5

doc = fitz.open(pdf)
p = doc[page_no - 1]
clip = fitz.Rect(x0, y0, x1, y1)
pix = p.get_pixmap(matrix=fitz.Matrix(zoom, zoom), clip=clip)
img = Image.frombytes('RGB', (pix.width, pix.height), pix.samples)
a = np.array(img)
gray = a.min(axis=2)
rows = np.where((gray < 250).any(axis=1))[0]
cols = np.where((gray < 250).any(axis=0))[0]
m = 6
ry0, ry1 = max(0, rows[0] - m), min(a.shape[0], rows[-1] + m)
rx0, rx1 = max(0, cols[0] - m), min(a.shape[1], cols[-1] + m)
img.crop((rx0, ry0, rx1, ry1)).save(out)
print('saved', out, 'box=(%.0f,%.0f,%.0f,%.0f)' % (x0, y0, x1, y1))