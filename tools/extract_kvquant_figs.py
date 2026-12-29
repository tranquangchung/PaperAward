import pymupdf, shutil, os

SRC = ".cache/2401.18079.pdf"
DST = "assets/figs/kvquant-neurips2024"
CLIPS = [
    ("Figure_1", 1, (100, 60, 512, 207)),
    ("Figure_2", 3, (110, 85, 490, 196)),
    ("Figure_3", 7, (100, 58, 512, 195)),
]

doc = pymupdf.open(SRC)
os.makedirs("/tmp/kvfigs", exist_ok=True)
os.makedirs(DST, exist_ok=True)
mat = pymupdf.Matrix(3, 3)
for name, pno, clip in CLIPS:
    page = doc[pno]
    pix = page.get_pixmap(matrix=mat, clip=pymupdf.Rect(*clip))
    out = f"/tmp/kvfigs/{name}.png"
    pix.save(out)
    shutil.move(out, os.path.join(DST, f"{name}.png"))
    print(name, pix.width, pix.height)