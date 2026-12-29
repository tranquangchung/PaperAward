import pymupdf, os, json

PDF = ".cache/pdfs/2203.15455.pdf"
OUT = "assets/figs/wenet2-interspeech2022"
os.makedirs(OUT, exist_ok=True)

d = pymupdf.open(PDF)
Z = 3.0
mat = pymupdf.Matrix(Z, Z)

figs = [
    ("fig1", 1, pymupdf.Rect(50, 473, 292, 641),
     "U2++ framework. The dotted line denotes the second pass rescoring during the decoding stage."),
    ("fig2", 2, pymupdf.Rect(45, 38, 552, 146),
     "Language model solution in WeNet 2.0"),
    ("fig3", 2, pymupdf.Rect(50, 338, 292, 503),
     "Context graph for Chinese phrase ”不忘初心”. The failure arcs are highlighted in red lines."),
    ("fig4", 2, pymupdf.Rect(303, 163, 542, 333),
     "Unified IO in WeNet 2.0"),
]

manifest = {"paper_id": "wenet2-interspeech2022", "figures": []}
for name, pno, rect, caption in figs:
    pix = d[pno].get_pixmap(matrix=mat, clip=rect)
    path = f"{OUT}/{name}.png"
    pix.save(path)
    manifest["figures"].append({
        "id": name, "file": f"{name}.png",
        "caption": caption, "page": pno + 1,
        "width": pix.width, "height": pix.height,
    })
    print(name, pix.width, pix.height)

with open(f"{OUT}/manifest.json", "w") as f:
    json.dump(manifest, f, ensure_ascii=False, indent=2)
print("done")