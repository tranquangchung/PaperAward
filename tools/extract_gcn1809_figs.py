"""Extract GCN-over-pruned-dependency-trees paper figures (1=example, 2=architecture, 3=pruning curves).
Usage: python3 -I tools/extract_gcn1809_figs.py <pdf> <outdir>
Renders at 3x, saves PNGs into <outdir> (caller moves/verifies)."""
import sys, os
import pymupdf

pdf_path, outdir = sys.argv[1], sys.argv[2]
doc = pymupdf.open(pdf_path)

def merged_content_above(page, y_top_limit, y_bot):
    """Merge image/drawing rects inside the band above a caption."""
    rects = []
    for info in page.get_image_info(xrefs=True):
        r = pymupdf.Rect(info["bbox"])
        if r.y1 <= y_bot + 2 and r.y0 >= y_top_limit - 2 and r.width > 20:
            rects.append(r)
    for d in page.get_drawings():
        r = pymupdf.Rect(d["rect"])
        if r.y1 <= y_bot + 2 and r.y0 >= y_top_limit - 2 and r.width > 20 and r.height > 5:
            rects.append(r)
    if not rects:
        return None
    merged = pymupdf.Rect(rects[0])
    for r in rects[1:]:
        if abs(r.y1 - merged.y1) < 40 or abs(r.y0 - merged.y0) < 40 or r.intersects(merged):
            merged |= r
    return merged

locs = {}
for label in ["1", "2", "3"]:
    found = False
    for i in range(doc.page_count):
        rs = doc[i].search_for(f"Figure {label}:")
        if rs:
            locs[label] = (i, rs[0])
            found = True
            break
    if not found:
        print(f"Fig {label}: CAPTION NOT FOUND")

os.makedirs(outdir, exist_ok=True)
for label, (pno, cap) in locs.items():
    page = doc[pno]
    band_top = 40.0
    merged = merged_content_above(page, band_top, cap.y0 + 1)
    if merged is None:
        print(f"Fig {label}: no content found above caption (page {pno+1})")
        continue
    clip = pymupdf.Rect(max(0, merged.x0 - 6), max(band_top, merged.y0 - 6),
                        min(page.rect.width, merged.x1 + 6), min(cap.y0 - 2, merged.y1 + 6))
    pix = page.get_pixmap(matrix=pymupdf.Matrix(3, 3), clip=clip)
    tmp = os.path.join(outdir, f"fig{label}.png")
    pix.save(tmp)
    print(f"Fig {label}: page {pno+1} clip={tuple(round(v) for v in clip)} -> {pix.width}x{pix.height} size={os.path.getsize(tmp)}")
print("done")