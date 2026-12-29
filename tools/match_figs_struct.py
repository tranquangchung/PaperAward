"""Row/column ink-profile structural match: plain crops vs 5 embedded rasters."""
import io
import sys

import fitz
import numpy as np
from PIL import Image

PDF = ".cache/2004.14373.pdf"
DIR = "assets/figs/totto-emnlp2020/"
CROPS = ["fig1.png", "fig2.png", "fig3.png", "fig4.png", "fig5.png"]
XREFS = {438: 2, 468: 3, 502: 4, 536: 5, 566: 6}


def gray(p):
    return np.array(Image.open(p).convert("L"))


def profile(im, bins=48, thr=200):
    """Per-row and per-column ink fractions."""
    h, w = im.shape
    ink = im < thr
    rows = ink.sum(axis=1) / max(w, 1)
    cols = ink.sum(axis=0) / max(h, 1)

    def binv(a):
        n = len(a)
        out = np.zeros(bins)
        idx = (np.arange(n) * bins) / n
        for i in range(bins):
            lo, hi = int(idx[i]), max(int(idx[i]) + 1, int(idx[min(i + 1, bins - 1)]) + 1)
            seg = a[lo:hi]
            out[i] = seg.max() if len(seg) else 0
        return out

    return np.concatenate([binv(rows), binv(cols)])


def main():
    doc = fitz.open(PDF)
    ravs = {}
    for xref in XREFS:
        img = doc.extract_image(xref)
        ravs[xref] = profile(np.array(Image.open(io.BytesIO(img["image"])).convert("L")))
    for c in CROPS:
        p = profile(gray(DIR + c))
        scores = []
        for xref, rp in ravs.items():
            d = float(np.abs(p - rp).mean())
            scores.append((d, xref))
        scores.sort()
        print(c, "->", ", ".join("Fig%d(x%d)=%.2f" % (XREFS[x], x, d) for d, x in scores))


if __name__ == "__main__":
    sys.exit(main())