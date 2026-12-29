#!/usr/bin/env python3
"""Crop figure regions from the SEAR PDF into assets/figs/hnl3343/."""
import os
import pymupdf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PDF = os.path.join(ROOT, ".cache", "hnl3343.pdf")
OUT = os.path.join(ROOT, "assets", "figs", "hnl3343")
os.makedirs(OUT, exist_ok=True)

# (name, page_index, rect in PDF points, zoom)
CROPS = [
    ("fig1_qa_example", 0, (302, 200, 508, 402), 3.0),  # hero: QA adversarial ladder a-d
    ("fig2_rules",      1, (78, 40, 522, 128),   3.0),  # contraction rule table + examples
    ("fig3_vqa",        2, (300, 44, 525, 135),  3.2),  # VQA color-question adversary ladder
    ("fig4_process",    3, (98, 44, 522, 143),   3.0),  # SEAR process: generalize/filter/select/vet
    ("fig5_experts",    6, (300, 55, 528, 187),  3.0),  # experts vs SEARs flipped-% bars
    ("fig6_time",       6, (300, 244, 528, 371), 3.0),  # minutes to create rules vs evaluate
]

doc = pymupdf.open(PDF)
for name, pno, rect, zoom in CROPS:
    page = doc[pno]
    pix = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), clip=pymupdf.Rect(*rect))
    path = os.path.join(OUT, name + ".png")
    pix.save(path)
    print(name, pix.width, "x", pix.height, "->", path)