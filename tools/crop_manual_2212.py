#!/usr/bin/env python3
"""Manual crops for NeuS2 figures (fix bounds; figcrop.py missed/misclipped some).
Usage: python3 tools/crop_manual_2212.py
"""
import pymupdf as fitz

PDF = '.cache/pdfs/2212.05231.pdf'
OUT = 'assets/figs/neus2-iccv2022/'

# (name, page_1based, x0, y0, x1, y1)
JOBS = [
    ('fig1.png', 1, 295, 287, 555, 478),      # teaser only; abstract text ends x=286.4
    ('fig2.png', 3, 305, 50, 548, 171),       # DTU scan 110 comparison + caption
    ('fig3.png', 4, 97, 71, 503, 280.5),      # incl. (b) label (ends 279.0), caption starts 281.4
    ('fig4.png', 8, 48, 50, 548, 211),        # DTU qualitative + caption
    ('fig10.png', 9, 310, 66, 543, 178),      # GTP/PT ablation; images start y=73
]

doc = fitz.open(PDF)
for name, pno, x0, y0, x1, y1 in JOBS:
    page = doc[pno - 1]
    pix = page.get_pixmap(matrix=fitz.Matrix(3, 3), clip=fitz.Rect(x0, y0, x1, y1))
    pix.save(OUT + name)
    print(name, pix.width, pix.height)