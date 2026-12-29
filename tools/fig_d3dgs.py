"""Crop figures for d3dgs-cvpr2024 from .cache/2309.13101.pdf."""
import os
import pymupdf

OUT = 'assets/figs/d3dgs-cvpr2024'
os.makedirs(OUT, exist_ok=True)

d = pymupdf.open('.cache/2309.13101.pdf')
jobs = [
    ('fig1_teaser.png', 0, pymupdf.Rect(47, 225, 578, 378)),
    ('fig2_pipeline.png', 2, pymupdf.Rect(40, 32, 575, 218)),
    ('fig3_qualitative_synth.png', 5, pymupdf.Rect(40, 72, 575, 663)),
    ('fig4_ablation_ast.png', 6, pymupdf.Rect(40, 62, 575, 204)),
    ('fig6_depth.png', 7, pymupdf.Rect(309, 218, 545, 345)),
]
for name, pno, rect in jobs:
    pix = d[pno].get_pixmap(matrix=pymupdf.Matrix(2.2, 2.2), clip=rect)
    pix.save(os.path.join(OUT, name))
    print(name, pix.width, pix.height)