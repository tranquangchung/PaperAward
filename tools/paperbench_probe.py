import sys, pymupdf
doc = pymupdf.open(".cache/paperbench.pdf")
probes = [
    (1, (30, 40, 585, 330), "p1_fig1"),
    (2, (30, 40, 585, 300), "p2_fig2"),
    (7, (30, 40, 585, 262), "p7_fig3"),
    (6, (295, 140, 590, 290), "p6_t4"),
    (5, (295, 60, 590, 260), "p5_t3"),
]
for pno, clip, name in probes:
    page = doc[pno]
    pix = page.get_pixmap(matrix=pymupdf.Matrix(2, 2), clip=pymupdf.Rect(*clip))
    pix.save(f".cache/probe_{name}.png")
    print(name, pix.width, pix.height)