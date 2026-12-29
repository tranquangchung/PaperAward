import pymupdf
import os

os.makedirs("assets/figs/sp-kd-iccv2019", exist_ok=True)
doc = pymupdf.open(".cache/hvi2925/paper.pdf")
mat = pymupdf.Matrix(2.5, 2.5)

jobs = [
    ("fig1-concept", 0, 200.0, 402.0, 295.0, 578.0),
    ("fig2-similarity", 1, 55.0, 274.0, 350.0, 578.0),
    ("fig3-matrices", 2, 55.0, 267.0, 85.0, 578.0),
    ("fig4-lsp-error", 4, 190.0, 320.0, 70.0, 578.0),
    ("fig5-gamma", 6, 170.0, 345.0, 325.0, 578.0),
]
for name, pno, y0, y1, x0, x1 in jobs:
    page = doc[pno]
    clip = pymupdf.Rect(x0, y0, x1, y1)
    pix = page.get_pixmap(matrix=mat, clip=clip)
    out = f"assets/figs/sp-kd-iccv2019/{name}.png"
    pix.save(out)
    print(out, pix.width, "x", pix.height, os.path.getsize(out))