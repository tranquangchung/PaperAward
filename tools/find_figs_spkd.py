import pymupdf
doc = pymupdf.open(".cache/hvi2925/paper.pdf")
for pno in range(len(doc)):
    txt = doc[pno].get_text()
    for tag in ("Figure 1.", "Figure 2.", "Figure 3.", "Figure 4.", "Figure 5."):
        if tag in txt:
            for b in doc[pno].get_text("blocks"):
                if b[4].startswith(tag):
                    print(tag, "page", pno, "caption_y0", round(b[1], 1),
                          "page_h", round(doc[pno].rect.height, 1),
                          "page_w", round(doc[pno].rect.width, 1))