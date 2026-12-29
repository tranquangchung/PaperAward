import pymupdf, os

os.makedirs("assets/figs/hml3257", exist_ok=True)
doc = pymupdf.open(".cache/hml3257/paper.pdf")
mat = pymupdf.Matrix(3, 3)

# Figure 1: discrete vs continuous filter (page index 2, top)
pix = doc[2].get_pixmap(matrix=mat, clip=pymupdf.Rect(45, 72, 570, 206))
pix.save("assets/figs/hml3257/fig1_discrete_continuous.png")
print("fig1", pix.width, pix.height)

# Figure 2: SchNet architecture overview (page index 3, top)
pix = doc[3].get_pixmap(matrix=mat, clip=pymupdf.Rect(45, 72, 570, 250))
pix.save("assets/figs/hml3257/fig2_architecture.png")
print("fig2", pix.width, pix.height)