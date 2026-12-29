import pymupdf

doc = pymupdf.open(".cache/hml3034/paper.pdf")
targets = ["Figure 1:", "Figure 2:", "Figure 3:", "Figure 4:", "Figure 5:", "Figure 6:"]
for pno in range(len(doc)):
    page = doc[pno]
    text = page.get_text()
    for t in targets:
        if t in text:
            r = page.search_for(t)
            if r:
                print(f"page {pno} {t} caption-y={r[0].y0:.0f}")
    imgs = page.get_images(full=True)
    if imgs:
        for im in imgs[:4]:
            bbox = page.get_image_bbox(pymupdf.Pixmap(doc, im[0])) if False else None
        print(f"page {pno} has {len(imgs)} images")
    dr = page.get_drawings()
    if dr:
        import pymupdf as m
        r = m.Rect()
        for d in dr:
            r |= d["rect"]
        print(f"page {pno} drawings bbox={r.x0:.0f},{r.y0:.0f},{r.x1:.0f},{r.y1:.0f}")