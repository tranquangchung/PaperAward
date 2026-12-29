"""Compare plain figN.png crops vs descriptive figN_<name>.png crops by
downscaled grayscale similarity (mean abs diff). Not committed data; helper."""
import sys
from PIL import Image

DIR = "assets/figs/totto-emnlp2020/"
PLAIN = [f"fig{i}.png" for i in range(1, 6)]
DESC = [
    "fig1_topic_distribution.png",
    "fig2_numerical_reasoning.png",
    "fig3_temporal_reasoning.png",
    "fig4_rare_topics.png",
    "fig5_rare_topic.png",
    "fig6_reference_language.png",
]


def sig(path, n=96):
    im = Image.open(path).convert("L").resize((n, n))
    return list(im.getdata())


def main():
    ds = {d: sig(DIR + d) for d in DESC}
    for p in PLAIN:
        ps = sig(DIR + p)
        scores = []
        for d, dv in ds.items():
            diff = sum(abs(a - b) for a, b in zip(ps, dv)) / len(ps)
            scores.append((diff, d))
        scores.sort()
        print(p, " -> ", ", ".join(f"{d}={s:.1f}" for s, d in scores[:3]))


if __name__ == "__main__":
    sys.exit(main())