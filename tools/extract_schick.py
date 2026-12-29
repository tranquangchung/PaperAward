import pymupdf
doc = pymupdf.open(".cache/schmidttacl2021/paper.pdf")
page = doc[0]
page.get_pixmap(clip=pymupdf.Rect(295, 200, 535, 440), matrix=pymupdf.Matrix(3, 3)).save("assets/figs/schicktacl2021/fig1.png")
print("saved")