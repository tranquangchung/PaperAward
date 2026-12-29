import json

p = "data/papers/ml/natarajan-nips2013.json"
d = json.load(open(p, encoding="utf-8"))
assert d.get("figure_anim") is None, "figure_anim already set"
fig = d["paper_figures"][0]
assert fig["file"] == "assets/figs/natarajan-nips2013/fig1-synthetic.png", fig["file"]

d["figure_anim"] = {
    "figure": fig["file"],
    "source": fig["caption"],
    "steps": [
        {
            "caption": "Five panels show one synthetic classification experiment at increasing noise levels. Panels (a)–(c) are training sets with noise rates 0, 0.2 and 0.4 per class; panels (d)–(e) show the boundaries the algorithm learns from the noisy sets, reaching 98.5% accuracy even at 0.4 noise.",
            "focus": None,
        },
        {
            "caption": "Panel (a): the noise-free training set. Two linearly separable point clouds — blue above, red below — are separated by a wide empty margin along the diagonal.",
            "focus": [[0.02, 0.0, 0.22, 0.55]],
        },
        {
            "caption": "Panel (b): the same data corrupted with noise rate 0.2. A fifth of the points now carry the wrong label, so red points have started appearing inside the blue cloud and vice versa near the boundary.",
            "focus": [[0.24, 0.0, 0.44, 0.55]],
        },
        {
            "caption": "Panel (c): a harsher corruption with noise rate 0.4. Nearly half the points in each region are mislabeled, and both clouds are heavily intermingled across the diagonal — far from linearly separable.",
            "focus": [[0.45, 0.0, 0.65, 0.55]],
        },
        {
            "caption": "Panel (d): classification result trained on the 0.2-noise set. The learned boundary hugs the true diagonal with 92.4% accuracy; most wrongly colored points are simply ignored rather than reshaping the boundary.",
            "focus": [[0.66, 0.0, 0.86, 0.55]],
        },
        {
            "caption": "Panel (e): classification result trained on the 0.4-noise set. Despite the heavily intermingled training data, the recovered boundary is still nearly perfect — 98.5% accuracy, the paper's headline result.",
            "focus": [[0.86, 0.0, 1.0, 0.55]],
        },
    ],
}

with open(p, "w", encoding="utf-8") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")