import pymupdf, os, json
PDF = ".cache/pdfs/2006.05205.pdf"
OUT = "assets/figs/bottleneck-gnn-iclr2021"
JSON = "data/papers/ml/bottleneck-gnn-iclr2021.json"
os.makedirs(OUT, exist_ok=True)
d = pymupdf.open(PDF)
caps = {os.path.basename(f["file"]): f["caption"] for f in json.load(open(JSON))["paper_figures"]}
Z = 3.0
mat = pymupdf.Matrix(Z, Z)
figs = [
    ("fig1", 1, pymupdf.Rect(106, 76, 494, 200)),
    ("fig2", 2, pymupdf.Rect(175, 78, 437, 172)),
    ("fig3", 4, pymupdf.Rect(283, 222, 506, 342)),
    ("fig4", 7, pymupdf.Rect(290, 360, 506, 496)),
]
manifest = {"paper_id": "bottleneck-gnn-iclr2021", "figures": []}
for name, pno, rect in figs:
    pix = d[pno].get_pixmap(matrix=mat, clip=rect)
    path = f"{OUT}/{name}.png"
    pix.save(path)
    manifest["figures"].append({"id": name, "file": f"{name}.png", "caption": caps[name + ".png"], "page": pno + 1, "width": pix.width, "height": pix.height})
with open(f"{OUT}/manifest.json", "w") as f:
    json.dump(manifest, f, ensure_ascii=False, indent=2)
print("done", [(f["id"], f["width"], f["height"]) for f in manifest["figures"]])