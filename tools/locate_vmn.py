#!/usr/bin/env python3
"""Locate figure captions for VectorMapNet PDF crop planning."""
import pymupdf

doc = pymupdf.open("/data/tranquangchung/workspace/My_App/PaperAward/.cache/pdfs/2206.08920.pdf")
for pno, cap in ((1, "Figure 1:"), (2, "Figure 2:"), (4, "Figure 3:"), (5, "Figure 4:")):
    page = doc[pno]
    print(f"== page {pno} caption {cap}: {page.search_for(cap)}")
    imgs = page.get_image_info()
    xs0 = min(i["bbox"][0] for i in imgs)
    ys0 = min(i["bbox"][1] for i in imgs)
    xs1 = max(i["bbox"][2] for i in imgs)
    ys1 = max(i["bbox"][3] for i in imgs)
    print(f"   union img bbox: ({xs0:.0f},{ys0:.0f})-({xs1:.0f},{ys1:.0f})")
doc.close()