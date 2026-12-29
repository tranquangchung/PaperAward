import os
import pymupdf

src = "/data/tranquangchung/workspace/My_App/PaperAward/.cache/pdfs/2203.10638.pdf"
out = "/data/tranquangchung/workspace/My_App/PaperAward/.cache/figs/2203.10638"
os.makedirs(out, exist_ok=True)
doc = pymupdf.open(src)
# Fig 1 p2, Fig 2 p3, Fig 3 p6, Fig 4+Table 1 p10, Fig 5+Tables 2-4 p12, Fig 6/7 p13
for i in [1, 2, 5, 9, 11, 12]:
    page = doc[i]
    pix = page.get_pixmap(dpi=150)
    pix.save(f"{out}/page{i+1}.png")
    print(f"page{i+1}.png", pix.width, pix.height)