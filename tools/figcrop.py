#!/usr/bin/env python3
"""Crop every "Figure N" out of an arXiv PDF.

Usage: python3 tools/figcrop.py <arxiv-id> [out_dir]
       python3 tools/figcrop.py <arxiv-id> --recrop N --trim L,T,R,B
         re-render fig N with its box shrunk (+) or grown (-) by L,T,R,B
         PDF points (e.g. --trim 0,0,0,14 cuts 14pt off the bottom)
  out_dir defaults to .cache/figs/<arxiv-id>/
Writes fig<N>.png (rendered at 2x, page-region crop, so vector figures work)
and manifest.json: [{number, page, caption, file, width, height}].

Method: find caption blocks ("Figure 3:" / "Fig. 3."), then take the band
between the caption and the nearest body-text paragraph above it on the same
page; the crop is the union of drawings, images and short label text in that
band. Always LOOK at the PNG before using it.
"""
import json, os, re, sys, urllib.request
import pymupdf as fitz

CAP_RE = re.compile(r'^\s*(Figure|Fig\.)\s*(\d+)\s*[:.|]', re.I)


def body_like(b, page_w):
    x0, y0, x1, y1, text = b[:5]
    words = len(text.split())
    return words >= 25 and (x1 - x0) > 0.35 * page_w


def crop_page(page, out_dir, seen):
    W, H = page.rect.width, page.rect.height
    blocks = [b for b in page.get_text("blocks") if b[6] == 0]
    gfx = [fitz.Rect(d["rect"]) for d in page.get_drawings()
           if d["rect"].width > 1 or d["rect"].height > 1]
    gfx += [fitz.Rect(i["bbox"]) for i in page.get_image_info()]
    gfx = [r for r in gfx if r.width < W * 0.98 or r.height < H * 0.9]
    res = []
    caps = [(b, CAP_RE.match(b[4])) for b in blocks]
    caps = [(b, m) for b, m in caps if m]
    for b, m in caps:
        num = int(m.group(2))
        if num in seen:
            continue
        cap = fitz.Rect(b[:4])
        # caption column: full width if caption is wide, else its column
        if cap.width > 0.55 * W:
            cx0, cx1 = 0, W
        else:
            cx0, cx1 = (0, W / 2 + 5) if cap.x1 < W / 2 + 20 else (W / 2 - 5, W)
        # top limit = bottom of nearest body paragraph / other caption above
        top = 30
        for o in blocks:
            r = fitz.Rect(o[:4])
            if r.y1 <= cap.y0 - 2 and r.x1 > cx0 and r.x0 < cx1:
                if body_like(o, W) or CAP_RE.match(o[4]) or o[4].lstrip().startswith("Table"):
                    top = max(top, r.y1)
        band = [r for r in gfx if r.y0 >= top - 2 and r.y1 <= cap.y0 + 2
                and r.x1 > cx0 and r.x0 < cx1]
        if not band:
            continue
        region = fitz.Rect(band[0])
        for r in band[1:]:
            region |= r
        for o in blocks:  # labels inside the figure band
            r = fitz.Rect(o[:4])
            if r.y0 >= top - 2 and r.y1 <= cap.y0 + 2 and r.x1 > cx0 and r.x0 < cx1 \
                    and not body_like(o, W):
                region |= r
        region = (region + (-4, -4, 4, 4)) & page.rect
        if region.height < 30 or region.width < 60:
            continue
        pix = page.get_pixmap(matrix=fitz.Matrix(2.5, 2.5), clip=region)
        fn = f"fig{num}.png"
        pix.save(os.path.join(out_dir, fn))
        # caption continues in the blocks right below it (math, line breaks)
        parts, last = [b[4]], fitz.Rect(b[:4])
        for o in sorted(blocks, key=lambda o: o[1]):
            r = fitz.Rect(o[:4])
            if o is b or r.y0 < last.y0 - 1:
                continue
            if r.y0 - last.y1 > 4 or r.x1 < cap.x0 - 5 or r.x0 > cap.x1 + 5:
                if r.y0 > last.y1 + 4:
                    break
                continue
            if CAP_RE.match(o[4]) or o[4].lstrip().startswith("Table"):
                break
            parts.append(o[4]); last = last | r
        caption = re.sub(r"\s+", " ", " ".join(parts)).strip()
        res.append({"number": num, "page": page.number + 1, "caption": caption,
                    "clip": [round(v, 1) for v in region],
                    "file": fn, "width": pix.width, "height": pix.height})
        seen.add(num)
    return res


def recrop(aid, n, trim):
    out = os.path.join(os.path.dirname(__file__), "..", ".cache", "figs", aid)
    man = json.load(open(os.path.join(out, "manifest.json")))
    f = next(x for x in man if x["number"] == n)
    doc = fitz.open(os.path.join(out, "paper.pdf"))
    page = doc[f["page"] - 1]
    r = fitz.Rect(f.get("clip") or page.rect)
    l, t, rr, b = [float(v) for v in trim.split(",")]
    r = fitz.Rect(r.x0 + l, r.y0 + t, r.x1 - rr, r.y1 - b) & page.rect
    pix = page.get_pixmap(matrix=fitz.Matrix(2.5, 2.5), clip=r)
    pix.save(os.path.join(out, f["file"]))
    f.update(clip=list(r), width=pix.width, height=pix.height)
    json.dump(man, open(os.path.join(out, "manifest.json"), "w"), indent=1)
    print("recropped", f["file"], list(r))


def main():
    aid = sys.argv[1]
    if "--recrop" in sys.argv:
        i = sys.argv.index("--recrop")
        return recrop(aid, int(sys.argv[i + 1]), sys.argv[sys.argv.index("--trim") + 1])
    out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(
        os.path.dirname(__file__), "..", ".cache", "figs", aid)
    os.makedirs(out, exist_ok=True)
    pdf = os.path.join(out, "paper.pdf")
    if not os.path.exists(pdf):
        import subprocess
        subprocess.run(["curl", "-sL", "--retry", "5", "--retry-all-errors", "-m", "120",
                        "-o", pdf, f"https://arxiv.org/pdf/{aid}"], check=True)
    doc = fitz.open(pdf)
    seen, man = set(), []
    for page in doc:
        man += crop_page(page, out, seen)
    json.dump(man, open(os.path.join(out, "manifest.json"), "w"), indent=1)
    for f in man:
        print(f"Figure {f['number']} p{f['page']} {f['width']}x{f['height']}  {f['caption'][:90]}")


if __name__ == "__main__":
    main()
