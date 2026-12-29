"""Match plain fig crops against the PDF's 5 embedded raster images (helper)."""
import io
import sys

import fitz
from PIL import Image

PDF = ".cache/2004.14373.pdf"
DIR = "assets/figs/totto-emnlp2020/"
CROPS = ["fig1.png", "fig2.png", "fig3.png", "fig4.png", "fig5.png"]
# (page, xref or None=render region, caption fig# above it)
RAYS = [
    (6, None, 1),
    (13, 438, 2),
    (13, 468, 3),
    (14, 502, 4),
    (14, 536, 5),
    (14, 566, 6),
]


def sig(im, n=64):
    return list(im.convert("L").resize((n, n)).getdata())


def main():
    doc = fitz.open(PDF)
    ravs = {}
    for pno, xref, fno in RAYS:
        if xref is None:
            pix = doc[pno - 1].get_pixmap(
                matrix=fitz.Matrix(2, 2), clip=fitz.Rect(80, 55, 532, 335)
            )
            im = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
        else:
            img = doc.extract_image(xref)
            im = Image.open(io.BytesIO(img["image"]))
        ravs[fno] = sig(im)
    cs = {c: sig(Image.open(DIR + c)) for c in CROPS}
    for c in CROPS:
        scores = []
        for fno, rv in ravs.items():
            v = cs[c]
            diff = sum(abs(a - b) for a, b in zip(v, rv)) / len(v)
            scores.append((diff, fno))
        scores.sort()
        print(c, "->", ", ".join(f"Fig{f}={d:.1f}" for d, f in scores))


if __name__ == "__main__":
    sys.exit(main())