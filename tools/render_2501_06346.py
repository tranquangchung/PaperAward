import sys
import pymupdf

src = "/data/tranquangchung/workspace/My_App/PaperAward/.cache/pdf/2501.06346.pdf"
out = "/data/tranquangchung/workspace/My_App/PaperAward/.cache/figs/2501.06346"
import os
os.makedirs(out, exist_ok=True)
doc = pymupdf.open(src)
for i in [0, 3, 4, 6]:  # 0-indexed pages likely holding Fig 1, 2, 3+4, 5+6
    page = doc[i]
    pix = page.get_pixmap(dpi=150)
    pix.save(f"{out}/page{i+1}.png")
    print(f"page{i+1}.png", pix.width, pix.height)