"""Extract figure images from a paper PDF by caption search.

Usage: python3 -I tools/fig_extract.py <pdf> <outdir> <label csv> [zoom]
For each label (e.g. "Figure 1 |"): find first caption hit, bound the region
by the nearest caption-like label above it in the same column, then union all
vector-drawing and embedded-image rects inside that region to locate the
figure. Renders the union (padded to column width) at zoom, trims whitespace,
saves <outdir>/<sanitized-label>.png. Prints page + clip per hit.
"""
import sys, re, os
import fitz
from PIL import Image, ImageChops
import io

def trim_white(pix):
    img = Image.open(io.BytesIO(pix.tobytes("png"))).convert("RGB")
    bg = Image.new("RGB", img.size, (255, 255, 255))
    diff = ImageChops.difference(img, bg)
    bbox = diff.getbbox()
    if bbox:
        pad = 8
        l = max(0, bbox[0]-pad); t = max(0, bbox[1]-pad)
        r = min(img.width, bbox[2]+pad); b = min(img.height, bbox[3]+pad)
        img = img.crop((l, t, r, b))
    return img

def main():
    pdf, outdir, labels = sys.argv[1], sys.argv[2], sys.argv[3]
    zoom = float(sys.argv[4]) if len(sys.argv) > 4 else 2.5
    os.makedirs(outdir, exist_ok=True)
    doc = fitz.open(pdf)
    W = doc[0].rect.width
    for label in [l.strip() for l in labels.split(",") if l.strip()]:
        hit = None
        for pno in range(len(doc)):
            rects = doc[pno].search_for(label)
            if rects:
                hit = (pno, rects[0]); break
        if not hit:
            print(f"NOT FOUND: {label}"); continue
        pno, cap = hit
        page = doc[pno]
        # resolve caption's text block to learn real span (hit rect is just the fragment)
        span = cap
        for b in page.get_text("blocks"):
            br = fitz.Rect(b[:4])
            if br.y0 - 3 <= cap.y0 <= br.y1 + 3 and br.x0 - 5 <= cap.x0 <= br.x1 + 5:
                span = br
                break
        if span.width > 0.55 * W:  # caption spans width -> full-width figure
            col_x0, col_x1 = 20, W - 20
        elif span.x0 < W/2:
            col_x0, col_x1 = 20, W/2
        else:
            col_x0, col_x1 = W/2, W - 20
        # bound: nearest "Figure"/"Table"/"Algorithm" label above caption in column
        top = 40.0
        for word in ("Figure", "Table", "Algorithm"):
            for r2 in page.search_for(word):
                if r2.y1 < cap.y0 - 5 and col_x0 - 30 <= r2.x0 < col_x1:
                    top = max(top, r2.y1 + 1)  # closest label above wins
        # collect graphic rects inside region [top, cap.y1]
        rects = []
        for d in page.get_drawings():
            r = d["rect"]
            if r.y1 <= cap.y1 and r.y0 >= top - 2 and r.x1 > col_x0 - 30 and r.x0 < col_x1 + 30:
                if r.width < W and r.height < 700:
                    rects.append(r)
        for img in page.get_images(full=True):
            for r in page.get_image_rects(img[0]):
                if r.y1 <= cap.y1 + 2 and r.y0 >= top - 2:
                    rects.append(r)
        if rects:
            u = rects[0]
            for r in rects[1:]:
                u |= r
            clip = fitz.Rect(max(col_x0, u.x0 - 6), max(top, u.y0 - 6),
                             min(col_x1, u.x1 + 6), min(cap.y1, u.y1 + 6))
            # include caption in saved image only if figure is small
        else:
            clip = fitz.Rect(col_x0, top, col_x1, cap.y1)
        pix = page.get_pixmap(matrix=fitz.Matrix(zoom, zoom), clip=clip)
        name = re.sub(r"[^A-Za-z0-9]+", "_", label).strip("_") + ".png"
        out = os.path.join(outdir, name)
        trim_white(pix).save(out)
        print(f"page {pno+1}: {label} -> {out} clip={clip}")

if __name__ == "__main__":
    main()