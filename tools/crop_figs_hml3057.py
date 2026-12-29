"""Crop figures 1-3 from the NAG+SIM paper into assets/figs/hml3057/ (v2: wider rects)."""
import os
import pymupdf

os.makedirs("assets/figs/hml3057", exist_ok=True)
doc = pymupdf.open(".cache/hml3057/paper.pdf")
Z = pymupdf.Matrix(2.5, 2.5)

# Fig 1 (page 6, vector plot): widen left/top to include y-axis labels + title
p6 = doc[6]
clip = pymupdf.Rect(168, 58, 455, 236)
pix = p6.get_pixmap(matrix=Z, clip=clip)
pix.save("assets/figs/hml3057/fig1-scaleloss.png")
print("fig1", pix.width, pix.height)

# Fig 3 (page 11, adversarial example pairs): bigger margins for row labels
p11 = doc[11]
rects = []
for img in p11.get_images(full=True):
    for r in p11.get_image_rects(img[0]):
        rects.append(r)
u = rects[0]
for r in rects[1:]:
    u |= r
u = pymupdf.Rect(u.x0 - 14, u.y0 - 6, u.x1 + 14, u.y1 + 6)
u &= p11.rect
pix = p11.get_pixmap(matrix=Z, clip=u)
pix.save("assets/figs/hml3057/fig3-adv-examples.png")
print("fig3", u, pix.width, pix.height)