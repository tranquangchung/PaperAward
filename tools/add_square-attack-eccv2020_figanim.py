import json

P = "data/papers/vision/square-attack-eccv2020.json"
d = json.load(open(P))
assert d.get("figure_anim") is None, "figure_anim already set"
fig = d["paper_figures"][0]
assert fig["file"] == "assets/figs/square-attack-eccv2020/fig1_query_efficiency.png", fig["file"]

steps = [
    {
        "caption": "A grouped bar chart of the average number of queries needed by successful black-box attacks on three ImageNet models (VGG-16, ResNet-50, Inception v3). For each model, three attacks are compared: Square Attack in blue and two score-based baselines in orange and green. Shorter bars mean fewer queries.",
        "focus": None,
    },
    {
        "caption": "The legend names the three attacks: blue is Square Attack (the paper's method, marked \"ours\"), orange is the score-based attack of Al-Dujaili & O'Reilly, and green is the method of Meunier et al.",
        "focus": [[0.16, 0.06, 0.60, 0.20]],
    },
    {
        "caption": "The vertical axis counts average queries, with gridlines every 100 queries from 0 up to 400, so each bar's height can be read directly as a query budget.",
        "focus": [[0.0, 0.12, 0.22, 0.62]],
    },
    {
        "caption": "On VGG-16, Square Attack needs only about 30 queries (blue), versus roughly 90 for the orange baseline and about 210 for the green one - the blue bar is barely one-seventh the height of the green bar.",
        "focus": [[0.18, 0.32, 0.43, 0.62]],
    },
    {
        "caption": "On ResNet-50 the ordering repeats: Square Attack stays cheapest at about 70 queries, the orange baseline needs about 130, and the green baseline climbs to about 415, slightly above the top 400 gridline.",
        "focus": [[0.44, 0.10, 0.69, 0.62]],
    },
    {
        "caption": "On Inception v3 the margin widens again: about 195 queries for Square Attack versus about 470 for the orange bar - the tallest in the whole figure - and about 420 for the green one.",
        "focus": [[0.69, 0.05, 0.95, 0.62]],
    },
]

d["figure_anim"] = {"figure": fig["file"], "source": fig["caption"], "steps": steps}
with open(P, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")