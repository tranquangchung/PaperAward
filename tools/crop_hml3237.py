import pymupdf

doc = pymupdf.open(".cache/hml3237/paper.pdf")

# (page, x0, y0, x1, y1) in points; page 612x792
regions = {
    "fig1_features": (1, 92, 58, 520, 131),
    "fig2_recall": (2, 82, 60, 530, 420),
}
mat = pymupdf.Matrix(3, 3)
for name, (pg, x0, y0, x1, y1) in regions.items():
    pix = doc[pg].get_pixmap(matrix=mat, clip=pymupdf.Rect(x0, y0, x1, y1))
    out = "assets/figs/hml3237/%s.png" % name
    pix.save(out)
    print(out, pix.width, pix.height)