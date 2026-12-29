import json

p = "data/papers/ml/hml3172.json"
d = json.load(open(p, encoding="utf-8"))
assert d.get("figure_anim") is None, "figure_anim already set"
fig = d["paper_figures"][0]
assert fig["file"] == "assets/figs/hml3172/fig1.png", fig["file"]

d["figure_anim"] = {
    "figure": fig["file"],
    "source": fig["caption"],
    "steps": [
        {
            "caption": "Two side-by-side heatmaps on the two-moons toy task: each panel maps a 2D input region to a predicted uncertainty. Yellow means high certainty and blue means high uncertainty, so the whole figure is a direct comparison of where two methods feel unsure.",
            "focus": None,
        },
        {
            "caption": "Left panel: DUQ. The yellow background is the model being certain almost everywhere, and the single dark-blue diagonal band is its uncertainty. The band runs exactly along the decision boundary separating the two moons, so this network is sure about the data and only unsure where the classification is genuinely ambiguous.",
            "focus": [[0.04, 0.0, 0.47, 0.99]],
        },
        {
            "caption": "Zoom into the middle of the DUQ panel, where the two moons interleave. The dark uncertain band twists around the overlapping points and fades back to yellow a short distance away: uncertainty is switched on only in the region where the classes actually compete, which is what the authors call the ideal result.",
            "focus": [[0.13, 0.28, 0.35, 0.62]],
        },
        {
            "caption": "Right panel: a deep ensemble, shown as the contrast. Here the color roles are flipped, with dark blue meaning certainty. The ensemble is certain almost everywhere except in a pale halo of intermediate uncertainty that surrounds the two moons, so its uncertainty tracks the data distribution rather than the decision boundary.",
            "focus": [[0.54, 0.0, 0.99, 0.99]],
        },
        {
            "caption": "Zoom into the ensemble's halo. Layered grey-yellow rings glow around every point of both moons and reach farthest from sparse regions, while the space between the moons stays fully dark blue. Far from the data the ensemble confidently extrapolates, unlike DUQ, whose uncertainty band cuts straight across that gap.",
            "focus": [[0.60, 0.12, 0.93, 0.88]],
        },
    ],
}

with open(p, "w", encoding="utf-8") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")