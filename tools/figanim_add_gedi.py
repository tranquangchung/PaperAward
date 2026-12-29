import json

path = "data/papers/nlp/gedi-findings-emnlp2021.json"
d = json.load(open(path))
assert "figure_anim" not in d, "figure_anim already present"

d["figure_anim"] = {
    "figure": "assets/figs/gedi-findings-emnlp2021/fig1_gedi_bayes_guided.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "Overview: class codes steer a frozen GPT-2. Two GeDi passes plus a Bayes-rule contrast replace scanning the whole vocabulary, giving attribute control cheaply."
        },
        {
            "caption": "Pass 1: prefix \"The party was\" plus code <positive> enters GeDi, giving class probabilities for candidates like amazing (0.09), awful (0.01), cinematic (0.2).",
            "focus": [[0.05, 0.02, 0.98, 0.285]]
        },
        {
            "caption": "Pass 2 uses code <negative>: the same prefix now favors awful (0.09). Both passes still over-predict movie-review words like cinematic.",
            "focus": [[0.05, 0.35, 0.98, 0.49]]
        },
        {
            "caption": "Bayes rule cancels the domain bias: $P(\\mathrm{pos}|x_{1:t})$ is the positive likelihood over the sum of positive and negative likelihoods.",
            "focus": [[0.02, 0.60, 0.60, 0.775]]
        },
        {
            "caption": "Element-wise division normalizes the scores: amazing rises to 0.9, awful drops to 0.1, and biased cinematic lands at 0.5 like okay.",
            "focus": [[0.62, 0.62, 0.98, 0.755]]
        },
        {
            "caption": "Takeaway: one element-wise product with GPT-2's baseline $p_1,\\ldots,p_n$ steers decoding toward the attribute, with GPT-2 itself frozen.",
            "focus": [[0.62, 0.60, 0.98, 0.955]]
        }
    ]
}

with open(path, "w") as f:
    json.dump(d, f, indent=1, ensure_ascii=False)
    f.write("\n")
print("written", len(d["figure_anim"]["steps"]), "steps")