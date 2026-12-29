#!/usr/bin/env python3
"""Crop figure regions from the Objaverse-XL PDF into assets/figs/hml3316/."""
import os
import pymupdf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PDF = os.path.join(ROOT, ".cache", "hml3316.pdf")
OUT = os.path.join(ROOT, "assets", "figs", "hml3316")
os.makedirs(OUT, exist_ok=True)

# (name, page_index, rect in PDF points, zoom)
CROPS = [
    ("fig1_objects",   0, (105, 250, 508, 455), 2.6),  # hero: diverse object grid
    ("fig4_sankey",    4, (100, 195, 280, 320), 3.0),  # Sankey of sources -> dedup -> rendered
    ("fig5_nvs",       6, (60, 65, 545, 360),   2.4),  # Zero123-XL vs Zero123 comparisons
    ("fig6_scaling",   7, (120, 70, 505, 205),  3.0),  # scaling curves PSNR/LPIPS
]

doc = pymupdf.open(PDF)
for name, pno, rect, zoom in CROPS:
    page = doc[pno]
    pix = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), clip=pymupdf.Rect(*rect))
    path = os.path.join(OUT, name + ".png")
    pix.save(path)
    print(name, pix.width, "x", pix.height, "->", path)