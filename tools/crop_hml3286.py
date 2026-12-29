import pymupdf, os

os.makedirs("assets/figs/hml3286", exist_ok=True)
doc = pymupdf.open(".cache/hml3286.pdf")
mat = pymupdf.Matrix(3, 3)

# Figure 1: sampling comparison (page index 3, top)
pix = doc[3].get_pixmap(matrix=mat, clip=pymupdf.Rect(100, 66, 512, 197))
pix.save("assets/figs/hml3286/fig1_sampling.png")
print("fig1", pix.width, pix.height)

# Figure 2: self-pruning and progressive training (page index 4, top)
pix = doc[4].get_pixmap(matrix=mat, clip=pymupdf.Rect(100, 66, 512, 165))
pix.save("assets/figs/hml3286/fig2_pruning.png")
print("fig2", pix.width, pix.height)

# Figure 3: qualitative comparison (page index 5, top)
pix = doc[5].get_pixmap(matrix=mat, clip=pymupdf.Rect(100, 66, 512, 339))
pix.save("assets/figs/hml3286/fig3_qualitative.png")
print("fig3", pix.width, pix.height)