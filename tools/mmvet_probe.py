import sys, pymupdf
doc = pymupdf.open(".cache/mmvet.pdf")
# probe: page, clip(x0,y0,x1,y1), out name
probes = [
    (0, (30, 70, 585, 420), "p0_fig1"),
    (2, (30, 70, 585, 246), "p2_fig2"),
    (4, (300, 60, 585, 700), "p4_t2col"),
    (6, (50, 60, 300, 500), "p6_t4col"),
    (7, (50, 60, 300, 400), "p7_t6col"),
    (8, (130, 60, 585, 300), "p8_t8row"),
]
for pno, clip, name in probes:
    page = doc[pno]
    pix = page.get_pixmap(matrix=pymupdf.Matrix(2, 2), clip=pymupdf.Rect(*clip))
    pix.save(f".cache/probe_{name}.png")
    print(name, pix.width, pix.height)