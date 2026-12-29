#!/usr/bin/env python3
"""Helpers for the figure-animation team (field "figure_anim", player assets/figanim.js).

  python3 tools/figanim.py next                      # next paper to do (most cited first, SAFE, has figures)
  python3 tools/figanim.py layout <paper-id> <figN>  # text lines + shapes of that figure, as fractions [x0,y0,x1,y1]
  python3 tools/figanim.py grid <paper-id> <figN>    # figure with a labelled 0.1 grid -> read coordinates by eye
  python3 tools/figanim.py preview <paper-id>        # draw every step's boxes/arrows/labels -> .cache/figanim/<id>/step<k>.png
  python3 tools/figanim.py check <paper-id>          # validate the figure_anim spec

Coordinates are fractions of the figure image: x left->right, y top->bottom, 0..1.
"""
import glob, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)


def paper_path(pid):
    m = glob.glob(f"data/papers/*/{pid}.json")
    if not m:
        sys.exit(f"no paper {pid}")
    return m[0]


def load(pid):
    return json.load(open(paper_path(pid), encoding="utf-8"))


def cmd_next():
    """Most-cited SAFE paper that has paper_figures but no figure_anim and no figanim claim.
    The network FS is slow, so the candidate list is cached for 10 minutes
    (.cache/figanim/cands.json); per call only the top candidates are checked."""
    import time
    now = time.time()
    cache = ".cache/figanim/cands.json"
    cands = None
    try:
        c = json.load(open(cache))
        if now - c["t"] < 600:
            cands = c["cands"]
    except Exception:
        pass
    if cands is None:
        cites = {}
        try:
            cites = {k: (v or {}).get("count") or 0 for k, v in json.load(open("data/citations.json")).items()}
        except Exception:
            pass
        cands = []
        for f in glob.glob("data/papers/*/*.json"):
            try:
                d = json.load(open(f, encoding="utf-8"))
            except Exception:
                continue
            if d.get("figure_anim") or not d.get("paper_figures"):
                continue
            pid = os.path.basename(f)[:-5]
            cands.append([-(cites.get(pid) or 0), pid, f])
        cands.sort()
        os.makedirs(os.path.dirname(cache), exist_ok=True)
        json.dump({"t": now, "cands": cands}, open(cache + ".tmp", "w"))
        os.replace(cache + ".tmp", cache)
    names = set(os.listdir(".claims"))   # one directory read; stat only the claims of each candidate
    for _, pid, f in cands:
        if f"figanim-{pid}" in names or not os.path.exists(f):
            continue
        if now - os.path.getmtime(f) < 3 * 3600:
            continue
        if any(pid in c and not os.path.exists(f".claims/{c}/status") for c in names):
            continue   # a writer/reviewer/fig worker is on it
        try:
            if json.load(open(f, encoding="utf-8")).get("figure_anim"):
                continue
        except Exception:
            continue
        print(pid); return
    print("NONE")

def find_fig(pid, fig):
    """Return (paper json, figure entry, image path, manifest entry or None)."""
    d = load(pid)
    n = re.sub(r"\D", "", fig) or "1"
    entry = None
    for e in d.get("paper_figures") or []:
        fn = os.path.basename(e.get("file") or e.get("src") or "")
        if fn == fig or fn == f"fig{n}.png" or str(e.get("label", "")).lower().endswith(f" {n}"):
            entry = e
            break
    if not entry:
        sys.exit(f"{pid}: no paper_figures entry for {fig}; have: " +
                 ", ".join(os.path.basename(e.get('file') or e.get('src') or '') for e in d.get('paper_figures') or []))
    _f = entry.get("file") or entry.get("src") or ""
    img = _f if _f.startswith("assets/") else f"assets/{_f}"
    man = None
    aid = d.get("arxiv_id")
    mp = f".cache/figs/{aid}/manifest.json" if aid else None
    if mp and os.path.exists(mp):
        for m in json.load(open(mp)):
            if str(m.get("number")) == n:
                man = m
                break
    return d, entry, img, man


def cmd_layout(pid, fig):
    import pymupdf
    from PIL import Image
    d, entry, img, man = find_fig(pid, fig)
    W, H = Image.open(img).size
    print(f"image {img}  {W}x{H}px  (aspect {W/H:.3f})")
    if not man:
        print("no PDF manifest for this figure: look at the image and estimate fractions yourself "
              "(run `python3 tools/figcrop.py <arxiv-id>` first if the paper has an arxiv_id).")
        return
    pdf = f".cache/figs/{d['arxiv_id']}/paper.pdf"
    doc = pymupdf.open(pdf)
    page = doc[man["page"] - 1]          # manifest pages are 1-based
    x0, y0, x1, y1 = man["clip"]
    cw, ch = x1 - x0, y1 - y0
    if abs((cw / ch) - (W / H)) / (W / H) > 0.03:
        print(f"WARNING: PDF clip aspect {cw/ch:.3f} != image aspect {W/H:.3f}; the image was trimmed/re-cropped, "
              "fractions below may be off by a few % - check with `preview`.")
    fr = lambda r: [round((r[0] - x0) / cw, 3), round((r[1] - y0) / ch, 3),
                    round((r[2] - x0) / cw, 3), round((r[3] - y0) / ch, 3)]
    clip = pymupdf.Rect(x0, y0, x1, y1)
    # Does the manifest clip really show this image? (assets are sometimes re-cropped)
    try:
        import io
        pix = page.get_pixmap(matrix=pymupdf.Matrix(1, 1), clip=clip)
        a = Image.open(io.BytesIO(pix.tobytes("png"))).convert("L").resize((64, 32))
        b = Image.open(img).convert("L").resize((64, 32))
        diff = sum(abs(x - y) for x, y in zip(a.getdata(), b.getdata())) / (64 * 32)
    except Exception:
        diff = 0
    if diff > 18:
        print(f"MISMATCH (diff {diff:.0f}): the PDF manifest region is NOT this image (it was re-cropped).")
        print("Do not use PDF coordinates. Run `python3 tools/figanim.py grid " + pid + " " + fig +
              "` and read fractions from the grid image instead.")
        return
    print(f"manifest region matches the image (diff {diff:.0f})")
    print("\nTEXT LINES  [x0, y0, x1, y1]  text")
    lines = {}
    for w in page.get_text("words", clip=clip):
        key = (w[5], w[6])
        L = lines.setdefault(key, [w[0], w[1], w[2], w[3], []])
        L[0], L[1], L[2], L[3] = min(L[0], w[0]), min(L[1], w[1]), max(L[2], w[2]), max(L[3], w[3])
        L[4].append(w[4])
    for L in sorted(lines.values(), key=lambda L: (round(L[1]), L[0])):
        print(fr(L), " ".join(L[4]))
    print("\nSHAPES (boxes/panels drawn in the figure, biggest first)  [x0, y0, x1, y1]  w x h")
    shapes = []
    for p in page.get_drawings():
        r = p.get("rect")
        if not r or not clip.intersects(r):
            continue
        r = r & clip
        if r.width < cw * 0.04 or r.height < ch * 0.04:
            continue
        shapes.append((r.width * r.height, r))
    seen = []
    for _, r in sorted(shapes, key=lambda t: -t[0]):
        f = fr(r)
        if any(max(abs(a - b) for a, b in zip(f, s)) < 0.02 for s in seen):
            continue
        seen.append(f)
        print(f, f"{f[2]-f[0]:.2f} x {f[3]-f[1]:.2f}")
        if len(seen) >= 40:
            break
    imgs = [i for i in page.get_image_info() if pymupdf.Rect(i["bbox"]).intersects(clip)]
    if imgs:
        print("\nRASTER IMAGES inside the figure")
        for i in imgs:
            print(fr(pymupdf.Rect(i["bbox"]) & clip))


def cmd_grid(pid, fig):
    """Overlay a labelled 0.1 grid (minor 0.05) so a vision model can read fractions."""
    from PIL import Image, ImageDraw, ImageFont
    d, entry, img, man = find_fig(pid, fig)
    im = Image.open(img).convert("RGB")
    W, H = im.size
    if W < 1000:
        im = im.resize((1000, round(1000 * H / W))); W, H = im.size
    dr = ImageDraw.Draw(im, "RGBA")
    try:
        font = ImageFont.truetype("DejaVuSans-Bold.ttf", 14)
    except Exception:
        font = ImageFont.load_default()
    for i in range(1, 20):
        f = i / 20
        major = i % 2 == 0
        col = (220, 38, 38, 150) if major else (37, 99, 235, 70)
        dr.line([f * W, 0, f * W, H], fill=col, width=1)
        dr.line([0, f * H, W, f * H], fill=col, width=1)
        if major:
            dr.text((f * W + 2, 2), f"{f:.1f}", fill=(220, 38, 38), font=font)
            dr.text((2, f * H + 2), f"{f:.1f}", fill=(220, 38, 38), font=font)
    out = f".cache/figanim/{pid}"
    os.makedirs(out, exist_ok=True)
    p = f"{out}/{os.path.basename(img)[:-4]}-grid.png"
    im.save(p)
    print(p, "(red lines every 0.1, blue every 0.05; x across the top, y down the left)")


def cmd_preview(pid):
    from PIL import Image, ImageDraw, ImageFont
    d = load(pid)
    fa = d.get("figure_anim") or sys.exit("no figure_anim in " + pid)
    base = Image.open(fa["figure"]).convert("RGB")
    W, H = base.size
    out = f".cache/figanim/{pid}"
    os.makedirs(out, exist_ok=True)
    try:
        font = ImageFont.truetype("DejaVuSans-Bold.ttf", max(12, W // 45))
    except Exception:
        font = ImageFont.load_default()
    for k, st in enumerate(fa.get("steps", []), 1):
        im = base.copy()
        focus = st.get("focus") or []
        if focus:
            dim = Image.new("RGBA", im.size, (15, 23, 42, 158))
            dd = ImageDraw.Draw(dim)
            for b in focus:
                dd.rectangle([b[0] * W, b[1] * H, b[2] * W, b[3] * H], fill=(0, 0, 0, 0))
            im = Image.alpha_composite(im.convert("RGBA"), dim).convert("RGB")
        dr = ImageDraw.Draw(im)
        for b in focus:
            dr.rectangle([b[0] * W, b[1] * H, b[2] * W, b[3] * H], outline=(245, 158, 11), width=3)
        for a in st.get("arrows") or []:
            dr.line([a[0] * W, a[1] * H, a[2] * W, a[3] * H], fill=(225, 29, 72), width=4)
            dr.ellipse([a[2] * W - 6, a[3] * H - 6, a[2] * W + 6, a[3] * H + 6], fill=(225, 29, 72))
        for l in st.get("labels") or []:
            dr.text((l["x"] * W, l["y"] * H), l["text"], fill=(225, 29, 72), font=font, anchor="mm")
        p = f"{out}/step{k}.png"
        im.save(p)
        print(p, "|", st.get("caption", "")[:100])


def cmd_check(pid):
    d = load(pid)
    fa = d.get("figure_anim")
    errs = []
    if not isinstance(fa, dict):
        sys.exit("no figure_anim")
    if not os.path.exists(fa.get("figure", "")):
        errs.append(f"figure file missing: {fa.get('figure')}")
    if not fa.get("source"):
        errs.append('missing "source" (e.g. "Figure 2 of the paper")')
    steps = fa.get("steps") or []
    if not 3 <= len(steps) <= 10:
        errs.append(f"{len(steps)} steps (want 3-10)")
    for k, st in enumerate(steps, 1):
        c = st.get("caption", "")
        if not c:
            errs.append(f"step {k}: empty caption")
        if len(c.split()) > 55:
            errs.append(f"step {k}: caption {len(c.split())} words (max 55)")
        for b in st.get("focus") or []:
            if len(b) != 4 or not all(0 <= v <= 1 for v in b) or b[0] >= b[2] or b[1] >= b[3]:
                errs.append(f"step {k}: bad focus box {b}")
            elif (b[2] - b[0]) * (b[3] - b[1]) > 0.85:
                errs.append(f"step {k}: focus box covers almost everything {b}")
        for a in st.get("arrows") or []:
            if len(a) != 4 or not all(0 <= v <= 1 for v in a):
                errs.append(f"step {k}: bad arrow {a}")
        for l in st.get("labels") or []:
            if not (0 <= l.get("x", -1) <= 1 and 0 <= l.get("y", -1) <= 1 and l.get("text")):
                errs.append(f"step {k}: bad label {l}")
            elif len(l["text"]) > 28:
                errs.append(f"step {k}: label too long ({len(l['text'])} chars, max 28)")
        if re.search(r"(?<!\\)\b[A-Za-z]+_[A-Za-z]{2,}", re.sub(r"\$[^$]*\$", "", c)):
            errs.append(f"step {k}: math outside $...$")
    if errs:
        print("\n".join(errs))
        sys.exit(1)
    print("OK", pid, len(steps), "steps")


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a:
        sys.exit(__doc__)
    {"next": lambda: cmd_next(), "layout": lambda: cmd_layout(a[1], a[2]),
     "preview": lambda: cmd_preview(a[1]), "grid": lambda: cmd_grid(a[1], a[2]), "check": lambda: cmd_check(a[1])}[a[0]]()
