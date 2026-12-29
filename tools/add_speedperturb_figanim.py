import json

P = "data/papers/speech/speedperturb-interspeech2015.json"
with open(P) as f:
    d = json.load(f)
assert d.get("figure_anim") is None
fig = d["paper_figures"][0]
source = fig["caption"]

fa = {
    "figure": fig["file"],
    "source": source,
    "steps": [
        {
            "caption": "Average log-likelihood over iterations for four curves: baseline and speed-perturbed models, each fit on training data (solid lines) and evaluated on cross-validation data (dashed lines). Speed perturbation drags every curve down, but the baseline pair and the speed-perturbed pair each end the run at similar heights.",
            "focus": None,
        },
        {
            "caption": "Early iterations (left side): all four curves start low, near -2, and climb steeply. Here the speed-perturbed curves (dashed) start below their solid counterparts, and the two training curves rise above the two cross-validation curves.",
            "focus": [[0.10, 0.35, 0.55, 0.95]],
        },
        {
            "caption": "Late in training (right side), the baseline pair: solid blue (training data) plateaus around -1.45 while solid red (cross-validation data) plateaus near -1.59. The gap between them is the baseline model's overfitting.",
            "focus": [[0.50, 0.05, 1.0, 0.62]],
        },
        {
            "caption": "Now the speed-perturbed pair on the same right side: dashed blue (training) ends near -1.50 and dashed red (cross-validation) near -1.58. Both sit below the solid baseline curves, yet the training/validation gap is visibly smaller than the baseline's - the point of the speed perturbation.",
            "focus": [[0.50, 0.15, 1.0, 0.65]],
        },
        {
            "caption": "The legend pins down the encoding: blue = baseline, red = speed-perturbed; solid = training data, dashed = cross-validation data. The x-axis is the number of training iterations (15 to 135), the y-axis is average log-likelihood per frame.",
            "focus": [[0.35, 0.57, 0.95, 0.86]],
        },
    ],
}

d["figure_anim"] = fa
with open(P, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")