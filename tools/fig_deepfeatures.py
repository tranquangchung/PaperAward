import pymupdf, os

SRC = '.cache/deepfeatures-2014.pdf'
OUT = 'assets/figs/deepfeatures-eccv2014'
os.makedirs(OUT, exist_ok=True)

jobs = [
    ('fig1_teaser.png',    1,  pymupdf.Rect(30, 22, 385, 138)),
    ('fig2_cnn.png',       5,  pymupdf.Rect(30, 35, 385, 149)),
    ('fig4_detector.png',  7,  pymupdf.Rect(30, 35, 385, 134)),
    ('fig5_breakpoints.png', 8, pymupdf.Rect(30, 35, 385, 172)),
    ('fig8_pr.png',        13, pymupdf.Rect(30, 25, 385, 117)),
]

d = pymupdf.open(SRC)
for name, pno, rect in jobs:
    pix = d[pno].get_pixmap(matrix=pymupdf.Matrix(2.2, 2.2), clip=rect)
    pix.save(os.path.join(OUT, name))
    print(name, pix.width, 'x', pix.height)