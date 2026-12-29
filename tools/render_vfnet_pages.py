import os
import pymupdf

src = "/data/tranquangchung/workspace/My_App/PaperAward/.cache/pdfs/2008.13367.pdf"
out = "/data/tranquangchung/workspace/My_App/PaperAward/.cache/figs/2008.13367"
os.makedirs(out, exist_ok=True)
doc = pymupdf.open(src)
# Fig 1 p1, Fig 2 p3, Fig 3 p5, Fig 4 p9
for i in [0, 2, 4, 8]:
    page = doc[i]
    pix = page.get_pixmap(dpi=150)
    pix.save(f"{out}/page{i+1}.png")
    print(f"page{i+1}.png", pix.width, pix.height)