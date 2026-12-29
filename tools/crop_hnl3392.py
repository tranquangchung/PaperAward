import pymupdf, os

OUT = "assets/figs/hnl3392"
os.makedirs(OUT, exist_ok=True)
d = pymupdf.open(".cache/hnl3392.pdf")

# (page_index, y0, y1, name) — figure region above caption, full text width
jobs = [
    (0, 60, 648, "fig1_agentlm_perf.png"),
    (1, 58, 222, "fig2_overview.png"),
    (7, 58, 255, "fig3_error_contrib.png"),
    (8, 58, 363, "fig4_case_study.png"),
]
for pno, y0, y1, name in jobs:
    pg = d[pno]
    w = pg.rect.width
    clip = pymupdf.Rect(60, y0, w - 55, y1)
    pix = pg.get_pixmap(matrix=pymupdf.Matrix(3, 3), clip=clip)
    pix.save(os.path.join(OUT, name))
    print(name, pix.width, pix.height)