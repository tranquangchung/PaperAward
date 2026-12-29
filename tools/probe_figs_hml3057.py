"""Locate figure bounding boxes on each page of the NAG+SIM paper PDF."""
import pymupdf

doc = pymupdf.open(".cache/hml3057/paper.pdf")
for pno in range(len(doc)):
    page = doc[pno]
    drawings = page.get_drawings()
    images = page.get_images(full=True)
    # cluster drawing rects
    rects = [d["rect"] for d in drawings if d["rect"].width > 50 and d["rect"].height > 50]
    print(f"page {pno}: {len(images)} images, {len(rects)} big drawing rects")
    for r in rects[:6]:
        print(f"   rect {r.x0:.0f},{r.y0:.0f},{r.x1:.0f},{r.y1:.0f}")
    text = page.get_text()
    for line in text.splitlines():
        if line.strip().startswith("Figure"):
            print(f"   caption-line: {line.strip()[:80]}")