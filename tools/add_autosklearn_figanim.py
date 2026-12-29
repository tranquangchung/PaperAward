import json

P = "data/papers/ml/auto-sklearn-neurips2015.json"
d = json.load(open(P))
assert d.get("figure_anim") is None, "figure_anim already set"

d["figure_anim"] = {
    "figure": "assets/figs/auto-sklearn-neurips2015/fig1-workflow.png",
    "source": "Our improved AutoML approach. We add two components to Bayesian hyperparameter optimization of an ML framework: meta-learning for initializing the Bayesian optimizer and automated ensemble construction from configurations evaluated during optimization.",
    "steps": [
        {
            "caption": "The whole system in green: training data enters at the left, is turned into scored pipelines by the Bayesian loop, and every evaluated configuration flows into an ensemble that predicts $\\hat{Y}_{test}$ at the right.",
            "focus": None,
        },
        {
            "caption": "The input is $\\{X_{train}, Y_{train}, X_{test}, b, \\mathcal{L}\\}$. Meta-learning analyzes the dataset first and seeds the optimizer with promising starting configurations — one of the two components auto-sklearn adds.",
            "focus": [[0.0, 0.0, 0.40, 1.0]],
        },
        {
            "caption": "The Bayesian optimizer sits above the ML framework: pipelines it proposes are evaluated, and the measured performance is fed back (the arrows) so the next proposal is better.",
            "focus": [[0.35, 0.0, 0.80, 0.60]],
        },
        {
            "caption": "Each configuration inside the ML framework is a full pipeline: a data pre-processor, then a feature preprocessor, then a classifier — all three chosen and tuned by the search.",
            "focus": [[0.36, 0.35, 0.79, 1.0]],
        },
        {
            "caption": "Finally, build ensemble — the second added component — combines the configurations evaluated during the search into a single predictor that produces $\\hat{Y}_{test}$.",
            "focus": [[0.76, 0.0, 1.0, 1.0]],
        },
    ],
}

with open(P, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")