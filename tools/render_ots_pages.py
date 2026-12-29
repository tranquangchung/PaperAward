import os
import pymupdf

src = "/data/tranquangchung/workspace/My_App/PaperAward/.cache/pdfs/1712.06651.pdf"
out = "/data/tranquangchung/workspace/My_App/PaperAward/.cache/figs/1712.06651"
os.makedirs(out, exist_ok=True)
doc = pymupdf.open(src)
# Fig 1 p2, Fig 2 p4, Fig 3 p7, Fig 4 p10, Fig 5 p12, Fig 7 p14
for i in [1, 3, 6, 9, 11, 13]:
    page = doc[i]
    pix = page.get_pixmap(dpi=150)
    pix.save(f"{out}/page{i+1}.png")
    print(f"page{i+1}.png", pix.width, pix.height)