import pymupdf, sys

doc = pymupdf.open(sys.argv[1])
for pno in range(min(doc.page_count, 12)):
    text = doc[pno].get_text()
    for cap in ("Figure 1:", "Figure 2:", "Figure 5:", "Figure 8:", "Figure 9:"):
        if cap in text:
            i = text.find(cap)
            print(f"page {pno} | {cap} {text[i:i+70]!r}")
    infos = doc[pno].get_image_info()
    if infos:
        for j, im in enumerate(infos):
            b = im["bbox"]
            print(f"  page {pno} img {j} bbox={[round(v,1) for v in b]} w={im['width']} h={im['height']}")