import os

import fitz

os.makedirs("assets/figs/mmvp2024", exist_ok=True)
doc = fitz.open(".cache/ews.pdf")
# (page, clip rect, out)
targets = [
    (0, (44, 195, 568, 470), "fig1.png"),
    (2, (44, 133, 568, 278), "fig2.png"),
    (3, (44, 75, 568, 448), "fig3.png"),
]
for pno, clip, out in targets:
    page = doc[pno]
    pix = page.get_pixmap(matrix=fitz.Matrix(2.2, 2.2), clip=fitz.Rect(*clip))
    pix.save("assets/figs/mmvp2024/" + out)
    print(out, pix.width, pix.height)