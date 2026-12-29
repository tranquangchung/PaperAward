import pymupdf, os
doc = pymupdf.open(".cache/hvi2885/paper.pdf")
os.makedirs("assets/figs/lego-puzzles-eccv2025", exist_ok=True)
jobs = [
    ("fig1-tasks.png", 2, (50, 50, 562, 450)),
    ("fig2-pipeline.png", 4, (50, 50, 562, 215)),
    ("fig3-plan-vs-steps.png", 7, (50, 50, 562, 225)),
    ("fig4-generation.png", 8, (50, 50, 562, 247)),
]
for name, pno, r in jobs:
    page = doc[pno]
    pix = page.get_pixmap(matrix=pymupdf.Matrix(3, 3), clip=pymupdf.Rect(*r))
    out = f"assets/figs/lego-puzzles-eccv2025/{name}"
    pix.save(out)
    print(out, pix.width, "x", pix.height)