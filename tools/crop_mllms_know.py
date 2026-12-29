import pymupdf, os, json
PDF = ".cache/pdfs/2502.17422.pdf"
OUT = "assets/figs/mllms-know-where-to-look-iclr2025"
JSON = "data/papers/ml/mllms-know-where-to-look-iclr2025.json"
os.makedirs(OUT, exist_ok=True)
d = pymupdf.open(PDF)
caps = {os.path.basename(f["file"]): f["caption"] for f in json.load(open(JSON))["paper_figures"]}
Z = 3.0
mat = pymupdf.Matrix(Z, Z)
# raw regions in PDF coords; pixel-scan trims to content + 6px pad
figs = [
    ("fig1", 1, pymupdf.Rect(104, 82, 508, 186)),
    ("fig2", 4, pymupdf.Rect(104, 72, 508, 252)),
    ("fig3", 4, pymupdf.Rect(104, 506, 508, 684)),
    ("fig4", 5, pymupdf.Rect(104, 548, 508, 717)),
]
manifest = {"paper_id": "mllms-know-where-to-look-iclr2025", "figures": []}
PAD = 6
for name, pno, rect in figs:
    pix = d[pno].get_pixmap(matrix=mat, clip=rect)
    # find content bounds: pixels darker than 240
    w, h = pix.width, pix.height
    samples = pix.samples
    nch = pix.n
    minx, miny, maxx, maxy = w, h, -1, -1
    for y in range(0, h, 2):
        row = y * pix.stride
        for x in range(0, w, 2):
            o = row + x * nch
            if samples[o] < 240 or samples[o+1] < 240 or samples[o+2] < 240:
                if x < minx: minx = x
                if x > maxx: maxx = x
                if y < miny: miny = y
                if y > maxy: maxy = y
    if maxx < 0:
        print("EMPTY", name); continue
    minx = max(0, minx - PAD); miny = max(0, miny - PAD)
    maxx = min(w - 1, maxx + PAD); maxy = min(h - 1, maxy + PAD)
    sub_rect = pymupdf.Rect(rect.x0 + minx / Z, rect.y0 + miny / Z,
                            rect.x0 + (maxx + 1) / Z, rect.y0 + (maxy + 1) / Z)
    sub = d[pno].get_pixmap(matrix=mat, clip=sub_rect)
    path = f"{OUT}/{name}.png"
    sub.save(path)
    manifest["figures"].append({"id": name, "file": f"{name}.png", "caption": caps[name + ".png"], "page": pno + 1, "width": sub.width, "height": sub.height})
    print(name, "raw", w, h, "->", sub.width, sub.height)
with open(f"{OUT}/manifest.json", "w") as f:
    json.dump(manifest, f, ensure_ascii=False, indent=2)
print("done")