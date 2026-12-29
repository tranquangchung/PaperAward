import json

P = "data/papers/ml/hdml-nips2012.json"
d = json.load(open(P))
assert d.get("figure_anim") is None, "figure_anim already set"

fa = {
    "figure": "assets/figs/hdml-nips2012/hdml-fig1-mnist-precision.png",
    "source": "MNIST precision@$k$: (left) four methods (with 32-bit codes); (right) three code lengths.",
    "steps": [
        {
            "caption": "Precision@k retrieval curves on MNIST, plotted against the number of retrieved neighbors k (log scale). Left panel: four learning methods compared at 32-bit codes. Right panel: the linear triplet method at three code lengths, against Euclidean distance. High, flat curves that stay high for large k mean better retrieval - the goal of Norouzi and Blake's Hamming-distance metric learning.",
            "focus": None,
        },
        {
            "caption": "Left panel, all methods at 32-bit codes: the two-layer net trained with triplet loss (red) is essentially perfect, holding near 0.99 precision out to k in the thousands before collapsing. The blue pairwise-trained net, green linear triplet, and black linear pairwise curves trail below it - learned similarity beats raw feature distance even at the same tiny code length.",
            "focus": [0.0, 0.0, 0.47, 0.85],
        },
        {
            "caption": "Right panel, linear models with triplet loss at three code lengths: 128-bit (red) tops the chart, 64-bit (blue) just below, 32-bit (green) lower still, and all three beat Euclidean distance on bag-of-words (dotted black). More bits keep helping - but even 32 learned bits already beat the unlearned baseline.",
            "focus": [0.52, 0.0, 1.0, 0.85],
        },
    ],
}

d["figure_anim"] = fa
with open(P, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")