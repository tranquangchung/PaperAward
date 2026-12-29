#!/usr/bin/env python3
"""Clip a figure + its caption block from a PDF page.
Usage: python3 -I tools/fig_clip.py <pdf> <page(1-based)> <Figure N> <out.png> [zoom]
Finds the text block starting with the caption prefix; the figure = all content
between the top-most element above the caption and the caption bottom.
For column figures, pass x0 x1 instead of 'full' via 5th/6th args? Simpler:
if the caption x0 > page mid, use left half only when figure is in that column.
"""
import sys
import fitz
import numpy as np
from PIL import Image

pdf, page_no, cap_prefix, out = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]
zoom = float(sys.argv[5]) if len(sys.argv) > 5 else 2.5

doc = fitz.open(pdf)
p = doc[page_no - 1]
W, H = p.rect.width, p.rect.height

# caption blocks: all blocks whose text startswith cap_prefix, or follow it in same column
blocks = p.get_text('blocks')
cap_blocks = [b for b in blocks if b[4].strip().startswith(cap_prefix)]
if not cap_blocks:
    print('CAPTION NOT FOUND for', cap_prefix)
    sys.exit(1)
cap_top = min(b[1] for b in cap_blocks)
cap_bottom = max(b[3] for b in cap_blocks)
cap_x0 = min(b[0] for b in cap_blocks)

# determine figure x-range
if len(sys.argv) > 7:  # explicit x0 x1 override (args 6, 7)
    fig_x0, fig_x1 = float(sys.argv[6]), float(sys.argv[7])
elif cap_x0 > W * 0.35:  # right-ish column
    fig_x0 = W * 0.5 - 20
    fig_x1 = W - 15
else:
    fig_x0 = 15
    fig_x1 = W - 15

# figure top: min y0 of text blocks/images/drawings strictly above caption top
tops = []
for b in blocks:
    if b[3] <= cap_top + 1 and b[4].strip():
        tops.append(b[1])
for img in p.get_images(full=True):
    try:
        for r in p.get_image_rects(img[0]):
            if r.y1 <= cap_top + 1:
                tops.append(r.y0)
    except Exception:
        pass
fig_top = min(tops) if tops else 50

clip = fitz.Rect(fig_x0, max(0, fig_top - 4), fig_x1, cap_bottom + 2)
pix = p.get_pixmap(matrix=fitz.Matrix(zoom, zoom), clip=clip)
img = Image.frombytes('RGB', (pix.width, pix.height), pix.samples)
a = np.array(img)
gray = a.min(axis=2)
rows = np.where((gray < 250).any(axis=1))[0]
cols = np.where((gray < 250).any(axis=0))[0]
m = 6
y0, y1 = max(0, rows[0] - m), min(a.shape[0], rows[-1] + m)
x0, x1 = max(0, cols[0] - m), min(a.shape[1], cols[-1] + m)
img.crop((x0, y0, x1, y1)).save(out)
print('saved', out, 'page', page_no, 'caption_top=%.0f bottom=%.0f fig_top=%.0f' % (cap_top, cap_bottom, fig_top))