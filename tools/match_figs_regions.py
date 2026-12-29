"""Match plain/descriptive fig crops against rendered PDF regions above each
'Figure N:' caption. Helper, not committed data."""
import sys

import fitz
from PIL import Image

PDF = ".cache/2004.14373.pdf"
DIR = "assets/figs/totto-emnlp2020/"

# (fig#, page, y_top, y_bottom=caption top)
REGIONS = [
    (1, 6, 55, 335),
    (2, 13, 55, 344),
    (3, 13, 380, 714),
    (4, 14, 55, 228),
    (5, 14, 250, 395),
    (6, 14, 425, 729),
]
CROPS = [f"fig{i}.png" for i in range(1, 6)] + [
    "fig1_topic_distribution.png",
    "fig2_numerical_reasoning.png",
    "fig3_temporal_reasoning.png",
    "fig4_rare_topics.png",
    "fig5_rare_topic.png",
    "fig6_reference_language.png",
]


def sig(im, n=64):
    return list(im.convert("L").resize((n, n)).getdata())


def main():
    doc = fitz.open(PDF)
    zoom = 2.0
    regions = {}
    for fno, pno, yt, yb in REGIONS:
        page = doc[pno - 1]
        clip = fitz.Rect(80, yt, 532, yb)
        pix = page.get_pixmap(matrix=fitz.Matrix(zoom, zoom), clip=clip)
        im = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
        regions[fno] = sig(im)
    cs = {c: sig(Image.open(DIR + c)) for c in CROPS}
    for c in CROPS:
        scores = []
        for fno, rv in regions.items():
            v = cs[c]
            diff = sum(abs(a - b) for a, b in zip(v, rv)) / len(v)
            scores.append((diff, fno))
        scores.sort()
        print(c, "->", ", ".join(f"Fig{f}={d:.1f}" for d, f in scores[:3]))


if __name__ == "__main__":
    sys.exit(main())