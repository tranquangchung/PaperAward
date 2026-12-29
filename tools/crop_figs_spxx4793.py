import pymupdf
import os

os.makedirs("assets/figs/spxx4793", exist_ok=True)
doc = pymupdf.open(".cache/spxx4793/paper.pdf")
mat = pymupdf.Matrix(2.5, 2.5)

jobs = [
    ("fig1-teaser", 0, 305.0, 200.0, 542.0, 300.0),
    ("fig2-dataflow", 1, 314.0, 63.0, 532.0, 350.0),
    ("fig3-arch", 3, 55.0, 63.0, 288.0, 387.0),
    ("fig4-kernels", 4, 305.0, 63.0, 542.0, 184.0),
    ("fig5-transcription", 5, 53.0, 65.0, 300.0, 226.0),
]
for name, pno, x0, y0, x1, y1 in jobs:
    page = doc[pno]
    clip = pymupdf.Rect(x0, y0, x1, y1)
    pix = page.get_pixmap(matrix=mat, clip=clip)
    out = f"assets/figs/spxx4793/{name}.png"
    pix.save(out)
    print(out, pix.width, "x", pix.height, os.path.getsize(out))