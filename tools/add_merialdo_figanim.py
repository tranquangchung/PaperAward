import json

path = "data/papers/nlp/merialdo-cl1994.json"
with open(path) as f:
    d = json.load(f)
assert d.get("figure_anim") is None

fa = {
    "figure": "assets/figs/merialdo-cl1994/fig1.png",
    "source": "ML training from uniform distributions.",
    "steps": [
        {
            "caption": "Maximum-likelihood (ML/EM) training starting from uniform tag distributions: the top panel tracks tag error rate, the bottom tracks corpus perplexity, both over 50 iterations of Baum-Welch.",
            "focus": None,
        },
        {
            "caption": "The first few iterations do the heavy lifting: error rate plunges from $\\sim$23% to below 14% by iteration 10, as each E-step re-estimates tag distributions from the data.",
            "focus": [[0.0, 0.0, 0.4, 0.52]],
        },
        {
            "caption": "Then the curve flattens: after iteration 20 the error rate crawls from 12.1% to $\\sim$11.6% — ML converges, but to a point clearly above the 10.0% error of the rule-based RF-100 system.",
            "focus": [[0.5, 0.25, 1.0, 0.55]],
        },
        {
            "caption": "Perplexity behaves the same way: it drops from $\\sim$583 to $\\sim$450 with the same steep-then-flat shape. The likelihood guarantee ML actually keeps is steady decrease — not reaching the best possible model.",
            "focus": [[0.0, 0.55, 1.0, 1.0]],
        },
    ],
}

d["figure_anim"] = fa
with open(path, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")