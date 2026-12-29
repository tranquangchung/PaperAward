import fitz, os
doc = fitz.open(".cache/figs/2405.02246/paper.pdf")
outdir = "assets/figs/whatmatters-vlm-neurips2024"
os.makedirs(outdir, exist_ok=True)
crops = {
    "fig1": (1, (105, 427, 507, 685)),
    "fig2": (3, (105, 228, 488, 395)),
    "fig4": (20, (105, 246, 507, 406)),
}
mat = fitz.Matrix(2, 2)
for name, (pno, rect) in crops.items():
    page = doc[pno - 1]
    pix = page.get_pixmap(matrix=mat, clip=fitz.Rect(*rect))
    path = os.path.join(outdir, name + ".png")
    pix.save(path)
    print(name, pix.width, pix.height, path)