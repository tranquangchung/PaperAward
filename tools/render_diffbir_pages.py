import os
import pymupdf

src = "/data/tranquangchung/workspace/My_App/PaperAward/.cache/pdfs/2308.15070.pdf"
out = "/data/tranquangchung/workspace/My_App/PaperAward/.cache/figs/2308.15070"
os.makedirs(out, exist_ok=True)
doc = pymupdf.open(src)
# Fig 1 p1, Fig 2 p3, Fig 3 p3, Fig 4 p4, Fig 6 p5
for i in [0, 2, 3, 4]:
    page = doc[i]
    pix = page.get_pixmap(dpi=150)
    pix.save(f"{out}/page{i+1}.png")
    print(f"page{i+1}.png", pix.width, pix.height)