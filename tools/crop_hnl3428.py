import pymupdf, os

OUT = "assets/figs/hnl3428"
os.makedirs(OUT, exist_ok=True)
d = pymupdf.open(".cache/hnl3428.pdf")

# (page_index, x0, y0, x1, y1, name) — figure region above caption
jobs = [
    (3, 72, 58, 526, 165, "fig1_classes.png"),
    (4, 72, 58, 526, 243, "fig3_framenet.png"),
    (5, 72, 58, 526, 156, "fig5_cosine.png"),
    (7, 55, 58, 530, 172, "fig8_head_disable.png"),
]
for pno, x0, y0, x1, y1, name in jobs:
    pg = d[pno]
    clip = pymupdf.Rect(x0, y0, x1, y1)
    pix = pg.get_pixmap(matrix=pymupdf.Matrix(3, 3), clip=clip)
    pix.save(os.path.join(OUT, name))
    print(name, pix.width, pix.height)