import os
import pymupdf

OUT = 'assets/figs/ocean-eccv2020'
os.makedirs(OUT, exist_ok=True)
d = pymupdf.open('.cache/ocean-eccv2020.pdf')
jobs = [
    ('fig1_teaser.png', 1, pymupdf.Rect(130, 95, 490, 240)),
    ('fig2_labels.png', 4, pymupdf.Rect(135, 108, 481, 220)),
    ('fig3_framework.png', 8, pymupdf.Rect(133, 98, 487, 258)),
    ('fig4_plots.png', 11, pymupdf.Rect(244, 114, 514, 358)),
    ('fig5_features.png', 13, pymupdf.Rect(135, 110, 470, 180)),
    ('fig6_qualitative.png', 17, pymupdf.Rect(140, 115, 486, 438)),
]
for name, pno, clip in jobs:
    pix = d[pno].get_pixmap(matrix=pymupdf.Matrix(2.2, 2.2), clip=clip)
    pix.save(os.path.join(OUT, name))
    print(name, pix.width, pix.height)