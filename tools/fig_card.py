import fitz
from fitz import Matrix, Rect
import os

SRC = '.cache/compression-artifacts-iccv2015.pdf'
OUT = 'assets/figs/compression-artifacts-iccv2015'
os.makedirs(OUT, exist_ok=True)

JOBS = [
    # (name, page(1-based), x0, y0, x1, y1)
    ('fig1_motivation', 1, 305, 195, 551, 523),
    ('fig2_framework', 3, 50, 68, 562, 246),
    ('fig3_transfer', 4, 305, 64, 551, 288),
    ('fig4_filters', 5, 48, 66, 292, 172),
    ('fig5_convergence', 6, 55, 150, 285, 252),
    ('fig9_application', 8, 50, 455, 292, 674),
]

doc = fitz.open(SRC)
for name, pno, x0, y0, x1, y1 in JOBS:
    pix = doc[pno - 1].get_pixmap(matrix=Matrix(2.2, 2.2), clip=Rect(x0, y0, x1, y1))
    path = os.path.join(OUT, name + '.png')
    pix.save(path)
    print(path, pix.width, 'x', pix.height)