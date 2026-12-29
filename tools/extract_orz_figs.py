"""Extract Figure 1/2/3 clips from .cache/2503.24290.pdf (ORZ v2) to assets."""
import pymupdf
import shutil
import os

SRC = ".cache/2503.24290.pdf"
DST_DIR = "assets/figs/open-reasoner-zero-arxiv2025"

# (page_index, figure_name, clip rect) -- caption-anchored, generous margins
CLIPS = [
    (0, "Figure_1.png", (60, 463, 552, 716)),
    (3, "Figure_2.png", (60, 78, 552, 226)),
    (5, "Figure_3.png", (60, 78, 552, 315)),
]


def main():
    os.makedirs(DST_DIR, exist_ok=True)
    doc = pymupdf.open(SRC)
    for pno, name, clip in CLIPS:
        pg = doc[pno]
        pix = pg.get_pixmap(matrix=pymupdf.Matrix(3, 3), clip=pymupdf.Rect(*clip))
        tmp = "/tmp/orz_" + name
        pix.save(tmp)
        dst = os.path.join(DST_DIR, name)
        shutil.move(tmp, dst)
        print(name, pix.width, "x", pix.height, os.path.getsize(dst), "bytes")


if __name__ == "__main__":
    main()