import fitz

doc = fitz.open(".cache/nsc.pdf")
# (page, clip rect, out) — clips from get_image_info bboxes + small margin
targets = [
    (0, (304, 220, 549, 395), "fig1.png"),
    (3, (304, 588, 550, 707), "fig4.png"),
    (4, (44, 63, 300, 163), "fig5.png"),
]
for pno, clip, out in targets:
    page = doc[pno]
    pix = page.get_pixmap(matrix=fitz.Matrix(2.2, 2.2), clip=fitz.Rect(*clip))
    pix.save(".cache/nus/" + out)
    print(out, pix.width, pix.height)