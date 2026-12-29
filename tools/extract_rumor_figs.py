import os
import shutil
import pymupdf

SRC = ".cache/rumor-treernn-acl2018.pdf"
OUT = "assets/figs/rumor-treernn-acl2018"
os.makedirs(OUT, exist_ok=True)

CLIPS = [
    (4, pymupdf.Rect(65, 52, 540, 237), "fig-models.png"),  # Fig 3 hero
    (1, pymupdf.Rect(300, 58, 542, 171), "fig-trees.png"),  # Fig 1
    (7, pymupdf.Rect(65, 200, 540, 332), "fig-case.png"),   # Fig 5 (Fig 4 is a broken composite in the source PDF)
]

doc = pymupdf.open(SRC)
mat = pymupdf.Matrix(3, 3)
for pno, clip, name in CLIPS:
    page = doc[pno]
    pix = page.get_pixmap(matrix=mat, clip=clip)
    tmp = "/tmp/" + name
    pix.save(tmp)
    dest = os.path.join(OUT, name)
    shutil.move(tmp, dest)
    print(name, pix.width, pix.height, os.path.getsize(dest))