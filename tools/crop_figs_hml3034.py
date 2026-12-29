import pymupdf
import os

os.makedirs("assets/figs/hml3034", exist_ok=True)
doc = pymupdf.open(".cache/hml3034/paper.pdf")
mat = pymupdf.Matrix(2.5, 2.5)

jobs = [
    ("fig1-manifold", 1, 100.0, 40.0, 300.0, 186.0),
    ("fig2-graphical", 1, 306.0, 40.0, 558.0, 173.0),
    ("fig3-arch", 3, 85.0, 60.0, 535.0, 268.0),
    ("fig4-generations", 5, 100.0, 60.0, 460.0, 312.0),
    ("fig5-sphere", 6, 135.0, 78.0, 475.0, 420.0),
    ("fig6-uresnet", 12, 100.0, 212.0, 510.0, 570.0),
]
for name, pno, x0, y0, x1, y1 in jobs:
    page = doc[pno]
    clip = pymupdf.Rect(x0, y0, x1, y1)
    pix = page.get_pixmap(matrix=mat, clip=clip)
    out = f"assets/figs/hml3034/{name}.png"
    pix.save(out)
    print(out, pix.width, "x", pix.height, os.path.getsize(out))