import sys, fitz
pdf, outdir, *rest = sys.argv[1:]
pages = [int(x) for x in rest]
doc = fitz.open(pdf)
for p in pages:
    pg = doc[p]
    pix = pg.get_pixmap(dpi=150)
    pix.save(f"{outdir}/page{p}.png")
    print("saved", p)