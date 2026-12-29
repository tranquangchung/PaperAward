"""Extract CMN paper figures (2=hero architecture, 5=mapping viz, 6=T-SNE).
Usage: python3 -I tools/extract_cmn_figs.py <pdf> <outdir>
Renders at 3x, saves PNGs into <outdir> (caller moves/verifies)."""
import sys, os, shutil
import pymupdf

pdf_path, outdir = sys.argv[1], sys.argv[2]
doc = pymupdf.open(pdf_path)

def caption_rect(page, label):
    for i in range(page.number, doc.page_count):
        p = doc[i]
        rs = p.search_for(f"Figure {label}:")
        if rs:
            return i, rs[0]
    return None, None

def merged_content_above(page, y_top_limit, y_bot, x_lo, x_hi):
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
for label in ["2", "5", "6"]:
    found = False
    for i in range(doc.page_count):
        rs = doc[i].search_for(f"Figure {label}:")
        if rs:
            locs[label] = (i, rs[0])
            found = True
            break
    if not found:
        print(f"Fig {label}: CAPTION NOT FOUND")

os.makedirs("/tmp/cmnfigs", exist_ok=True)
for label, (pno, cap) in locs.items():
    page = doc[pno]
    band_top = 40.0
    # for Fig 6: limit band below Fig 5 caption bottom (full-width fig on page 8)
    if label == "6" and "5" in locs and locs["5"][0] == pno:
        c5 = locs["5"][1]
        # find end of fig5 caption block: 3 lines approx
        band_top = c5.y1 + 60
    merged = merged_content_above(page, band_top, cap.y0 + 1, 0, page.rect.width)
    if merged is None:
        print(f"Fig {label}: no content found above caption (page {pno+1})")
        continue
    clip = pymupdf.Rect(max(0, merged.x0 - 6), max(band_top, merged.y0 - 6),
                        min(page.rect.width, merged.x1 + 6), min(cap.y0 - 2, merged.y1 + 6))
    pix = page.get_pixmap(matrix=pymupdf.Matrix(3, 3), clip=clip)
    tmp = f"/tmp/cmnfigs/fig{label}.png"
    pix.save(tmp)
    # baked-in raster artifact check
    broken = [im["xref"] for im in page.get_image_info(xrefs=True) if im.get("smask") == 0 and im["width"] < 50]
    print(f"Fig {label}: page {pno+1} clip={tuple(round(v) for v in clip)} -> {pix.width}x{pix.height} os.path.getsize={os.path.getsize(tmp)} small_xrefs={broken}")
print("done")