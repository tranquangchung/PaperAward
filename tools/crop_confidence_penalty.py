import pymupdf, os, json
PDF = ".cache/pdfs/1701.06548.pdf"
OUT = "assets/figs/confidence-penalty-arxiv2017"
os.makedirs(OUT, exist_ok=True)
d = pymupdf.open(PDF)
Z = 3.0
mat = pymupdf.Matrix(Z, Z)
figs = [
    ("fig1", 2, pymupdf.Rect(58, 80, 556, 188),
     "Distribution of the magnitude of softmax probabilities on the MNIST validation set. A fully-connected, 2-layer, 1024-unit neural network was trained with dropout (left), label smoothing (center), and the confidence penalty (right). Dropout leads to a softmax distribution where probabilities are either 0 or 1. By contrast, both label smoothing and the confidence penalty lead to smoother output distributions, which results in better generalization."),
    ("fig2", 11, pymupdf.Rect(212, 143, 402, 288),
     "Norm of the gradient as training proceeds on the MNIST dataset. We plot the norm of the gradient while training with confidence penalty, dropout, label smoothing, and without regularization. We use early stopping on the validation set, which explains the difference in training steps between methods. Both confidence penalty and label smoothing result in smaller gradient norm."),
]
manifest = {"paper_id": "confidence-penalty-arxiv2017", "figures": []}
for name, pno, rect, caption in figs:
    pix = d[pno].get_pixmap(matrix=mat, clip=rect)
    path = f"{OUT}/{name}.png"
    pix.save(path)
    manifest["figures"].append({"id": name, "file": f"{name}.png", "caption": caption, "page": pno + 1, "width": pix.width, "height": pix.height})
with open(f"{OUT}/manifest.json", "w") as f:
    json.dump(manifest, f, ensure_ascii=False, indent=2)
print("done", [(f["id"], f["width"], f["height"]) for f in manifest["figures"]])