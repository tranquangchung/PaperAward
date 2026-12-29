"""Template-match plain fig crops against the 5 embedded rasters at multiple scales."""
import io
import sys

import cv2
import fitz
import numpy as np
from PIL import Image

PDF = ".cache/2004.14373.pdf"
DIR = "assets/figs/totto-emnlp2020/"
CROPS = ["fig1.png", "fig2.png", "fig3.png", "fig4.png", "fig5.png"]
XREFS = {438: 2, 468: 3, 502: 4, 536: 5, 566: 6}


def to_gray(path=None, data=None):
    if data is not None:
        im = Image.open(io.BytesIO(data))
    else:
        im = Image.open(path)
    return np.array(im.convert("L"))


def main():
    doc = fitz.open(PDF)
    ravs = {}
    for xref in XREFS:
        img = doc.extract_image(xref)
        ravs[xref] = to_gray(data=img["image"])
    for c in CROPS:
        crop = to_gray(path=DIR + c)
        scores = []
        for xref, rav in ravs.items():
            best = 0.0
            best_ar = None
            # try several scales of the raster to fit inside the crop
            h0 = rav.shape[0]
            for scale in [0.25, 0.4, 0.55, 0.7, 0.85, 1.0, 1.2]:
                h = int(h0 * scale)
                w = int(rav.shape[1] * scale)
                if h < 20 or w < 20 or h > crop.shape[0] or w > crop.shape[1]:
                    continue
                rs = cv2.resize(rav, (w, h), interpolation=cv2.INTER_AREA)
                res = cv2.matchTemplate(crop, rs, cv2.TM_CCOEFF_NORMED)
                v = float(res.max())
                if v > best:
                    best = v
            scores.append((best, xref))
        scores.sort(reverse=True)
        print(c, "->", ", ".join("x%d=%.3f" % (x, s) for s, x in scores))


if __name__ == "__main__":
    sys.exit(main())