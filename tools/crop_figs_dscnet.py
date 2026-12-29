import pymupdf
import os

os.makedirs("assets/figs/dscnet-iccv2023", exist_ok=True)
doc = pymupdf.open(".cache/hvi2967/paper.pdf")
mat = pymupdf.Matrix(2.5, 2.5)

jobs = [
    ("fig1-teaser", 0, 284.0, 480.0, 307.0, 547.0),
    ("fig2-method-overview", 3, 70.0, 284.0, 48.0, 547.0),
    ("fig3-dsconv-coords", 3, 590.0, 689.0, 48.0, 288.0),
    ("fig4-multiview-fusion", 4, 70.0, 169.0, 48.0, 288.0),
    ("fig5-ph-tcloss", 4, 70.0, 158.0, 307.0, 547.0),
    ("fig6-qualitative", 6, 70.0, 470.0, 48.0, 547.0),
    ("fig7-dsconv-visual", 8, 70.0, 154.0, 48.0, 288.0),
]
for name, pno, y0, y1, x0, x1 in jobs:
    page = doc[pno]
    clip = pymupdf.Rect(x0, y0, x1, y1)
    pix = page.get_pixmap(matrix=mat, clip=clip)
    out = f"assets/figs/dscnet-iccv2023/{name}.png"
    pix.save(out)
    print(out, pix.width, "x", pix.height, os.path.getsize(out))