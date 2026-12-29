import os, shutil
import pymupdf

SRC = ".cache/1704.05742.pdf"
OUT = "assets/figs/adversarial-multitask-acl2017"
os.makedirs(OUT, exist_ok=True)

# (page_index, clip, out_name)
CLIPS = [
    (3, pymupdf.Rect(68, 58, 292, 148), "fig-arch.png"),   # Fig 3 hero: ASP-MTL architecture
    (7, pymupdf.Rect(38, 62, 540, 176), "fig-neuron.png"), # Fig 5: sentiment plot + neuron heatmap
    (0, pymupdf.Rect(298, 233, 527, 305), "fig-sharing.png"),  # Fig 1: two sharing schemes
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
    print(name, pix.width, "x", pix.height, os.path.getsize(dest), "bytes")