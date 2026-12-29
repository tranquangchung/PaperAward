"""Match plain crops vs descriptive crops (ground-truth content). Pearson corr on resized gray."""
import sys

import cv2
import numpy as np

DIR = "assets/figs/totto-emnlp2020/"
PLAIN = ["fig1.png", "fig2.png", "fig3.png", "fig4.png", "fig5.png"]
DESC = {
    "fig1_topic_distribution.png": 1,
    "fig2_numerical_reasoning.png": 2,
    "fig3_temporal_reasoning.png": 3,
    "fig4_rare_topics.png": 4,
    "fig5_rare_topic.png": 5,
    "fig6_reference_language.png": 6,
}


def load(p):
    im = cv2.imread(DIR + p, cv2.IMREAD_GRAYSCALE)
    return im


def corr(a, b, size=(200, 200)):
    A = cv2.resize(a, size, interpolation=cv2.INTER_AREA).astype(np.float32)
    B = cv2.resize(b, size, interpolation=cv2.INTER_AREA).astype(np.float32)
    A -= A.mean()
    B -= B.mean()
    d = np.sqrt((A * A).sum() * (B * B).sum())
    return float((A * B).sum() / d) if d else 0.0


def main():
    desc = {k: load(k) for k in DESC}
    for p in PLAIN:
        a = load(p)
        scores = sorted(((corr(a, b), k) for k, b in desc.items()), reverse=True)
        print(p, "->", ", ".join("Fig%d(%s)=%.3f" % (DESC[k], k.split("_")[1][:4], s) for s, k in scores))


if __name__ == "__main__":
    sys.exit(main())