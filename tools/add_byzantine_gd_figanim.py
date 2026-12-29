import json

p = "data/papers/ml/byzantine-gd-nips2017.json"
with open(p, encoding="utf-8") as f:
    d = json.load(f)
assert d.get("figure_anim") is None, "figure_anim already set"

fig = d["paper_figures"][0]
assert fig["file"] == "assets/figs/byzantine-gd-nips2017/fig4_krum_vs_averaging.png"

steps = [
    {
        "caption": "Two panels track error against training rounds for two aggregation rules — averaging and Krum — under Gaussian Byzantine workers; the left panel has 0% Byzantine workers, the right 33%.",
        "focus": None,
    },
    {
        "caption": "Left panel (0% Byzantine): both rules start near 0.57 error, but averaging (purple) drops faster, ending near 0.13 at round 500 versus about 0.28 for Krum (green).",
        "focus": [[0.26, 0.10, 0.50, 0.95]],
    },
    {
        "caption": "Right panel (33% Byzantine): the picture flips — averaging stalls near 0.6 error and never converges, while Krum keeps descending to about 0.22, as if no Byzantine workers were present.",
        "focus": [[0.57, 0.10, 0.82, 0.95]],
    },
    {
        "caption": "Late rounds of the left panel: the gap between the curves widens and stabilizes — averaging settles near 0.13 while Krum plateaus around 0.28.",
        "focus": [[0.36, 0.45, 0.49, 0.86]],
    },
    {
        "caption": "Early-to-mid rounds of the right panel: averaging jitters around 0.6 from the very start, while Krum cuts down through 0.4 and keeps improving toward 0.3.",
        "focus": [[0.59, 0.30, 0.73, 0.86]],
    },
]

d["figure_anim"] = {
    "figure": fig["file"],
    "source": fig["caption"],
    "steps": steps,
}

with open(p, "w", encoding="utf-8") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")