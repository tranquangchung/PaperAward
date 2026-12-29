import pymupdf, sys

doc = pymupdf.open(sys.argv[1])
for pno in range(doc.page_count):
    text = doc[pno].get_text()
    for cap in ("Figure 1:", "Figure 2:", "Figure 3:"):
        if cap in text:
            i = text.find(cap)
            print(f"page {pno} | {cap} {text[i:i+90]!r}")
    infos = doc[pno].get_image_info()
    if infos and pno <= 8:
        for j, im in enumerate(infos):
            b = im["bbox"]
            print(f"  page {pno} img {j} bbox={[round(v,1) for v in b]} w={im['width']} h={im['height']}")