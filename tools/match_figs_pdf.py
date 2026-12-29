"""Identify plain figN.png crops by matching against embedded raster images
extracted from .cache/2004.14373.pdf with PyMuPDF. Helper, not committed data."""
import io
import sys

import fitz
from PIL import Image

PDF = ".cache/2004.14373.pdf"
DIR = "assets/figs/totto-emnlp2020/"
PLAIN = [f"fig{i}.png" for i in range(1, 6)]


def sig(im, n=96):
    im = im.convert("L").resize((n, n))
    return list(im.getdata())


def main():
    doc = fitz.open(PDF)
    emb = []  # (pno, xref, PIL image)
    for pno in range(len(doc)):
        page = doc[pno]
        for img in page.get_images(full=True):
            xref = img[0]
            try:
                pix = fitz.Pixmap(doc, xref)
                if pix.width < 200 or pix.height < 100:
                    continue
                if pix.n > 4:
                    pix = fitz.Pixmap(fitz.csRGB, pix)
                im = Image.open(io.BytesIO(pix.tobytes("png")))
                emb.append((pno + 1, xref, im))
            except Exception as e:
                print(f"page {pno+1} xref {xref}: {e}", file=sys.stderr)
    print(f"embedded images >=200x100: {len(emb)}")
    for pno, xref, im in emb:
        print(f"  page {pno} xref {xref} {im.size}")
    ds = [(p, x, sig(im)) for p, x, im in emb]
    for p in PLAIN:
        ps = sig(Image.open(DIR + p))
        scores = []
        for pno, xref, dv in ds:
            diff = sum(abs(a - b) for a, b in zip(ps, dv)) / len(ps)
            scores.append((diff, pno, xref))
        scores.sort()
        top = ", ".join(f"p{pno}/x{xref}={d:.1f}" for d, pno, xref in scores[:3])
        print(p, "->", top)


if __name__ == "__main__":
    sys.exit(main())