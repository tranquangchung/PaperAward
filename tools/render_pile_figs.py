import pymupdf

d = pymupdf.open(".cache/2101.00027.pdf")
for p in [0, 5, 6, 7, 8]:
    pg = d[p]
    pg.get_pixmap(dpi=110).save(f".cache/pile-p{p+1}.png")
    print(p + 1, "done")