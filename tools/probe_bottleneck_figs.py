import pymupdf

d = pymupdf.open(".cache/pdfs/2006.05205.pdf")

def cluster(rects, gap=8):
    boxes = sorted(rects, key=lambda r: r.y0)
    out = []
    cur = None
    for b in boxes:
        if cur is None or b.y0 > cur.y1 + gap:
            if cur:
                out.append(cur)
            cur = pymupdf.Rect(b)
        else:
            cur |= b
    if cur:
        out.append(cur)
    return out

# fig1 p1 (caption y206), fig2 p2 (caption y177): full width art above caption
for pno, ymax in [(1, 204), (2, 175)]:
    page = d[pno]
    boxes = [x["rect"] for x in page.get_drawings() if x["rect"].y1 < ymax]
    print(f"page {pno} drawing clusters (y<{ymax}):")
    for c in cluster(boxes):
        if c.height > 5 and c.width > 5:
            print(f"    ({c.x0:.1f},{c.y0:.1f},{c.x1:.1f},{c.y1:.1f})")
    # text blocks just above caption (axis/panel labels inside the figure)
    for b in page.get_text("blocks"):
        if b[3] < ymax and b[1] > 60:
            t = b[4].strip().replace("\n", "|")[:50]
            print(f"    TXT ({b[0]:.0f},{b[1]:.0f},{b[2]:.0f},{b[3]:.0f}) {t}")

# fig3 p4 caption (286,346), fig4 p7 caption (286,505): right column
for pno, ymax in [(4, 344), (7, 503)]:
    page = d[pno]
    boxes = [x["rect"] for x in page.get_drawings()
             if x["rect"].y1 < ymax and x["rect"].x0 > 280]
    print(f"page {pno} right-col clusters (x>280, y<{ymax}):")
    for c in cluster(boxes):
        if c.height > 5 and c.width > 5:
            print(f"    ({c.x0:.1f},{c.y0:.1f},{c.x1:.1f},{c.y1:.1f})")
    for b in page.get_text("blocks"):
        if b[3] < ymax and b[0] > 280 and b[1] > 200:
            t = b[4].strip().replace("\n", "|")[:50]
            print(f"    TXT ({b[0]:.0f},{b[1]:.0f},{b[2]:.0f},{b[3]:.0f}) {t}")