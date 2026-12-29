import json

P = "data/papers/ml/wmd-icml2015.json"
d = json.load(open(P))
assert d.get("figure_anim") is None, "figure_anim already set"
fig = d["paper_figures"][0]
assert fig["file"] == "assets/figs/wmd-icml2015/fig1.png", fig["file"]

steps = [
    {
        "caption": "The full picture: document 1 on the left, a word2vec embedding space in the middle, and document 2 on the right. Each blue word of document 1 sits at a point in the space and travels along an arrow toward its matched word of document 2.",
        "focus": None,
    },
    {
        "caption": "Document 1: 'Obama speaks to the media in Illinois.' The non-stop words are shown in blue - these are the units of mass that must be transported.",
        "focus": [[0.055, 0.03, 0.26, 0.80]],
    },
    {
        "caption": "The word2vec embedding space. Every blue word of document 1 is plotted as a point; every matched word of document 2 is a destination point, and the arrows trace each word's route to its match.",
        "focus": [[0.27, 0.01, 0.72, 0.90]],
    },
    {
        "caption": "One match up close: 'Obama' (blue, from document 1) is matched with 'President' (black, from document 2) because their embeddings are nearby, so Obama's mass travels only a short distance to reach it.",
        "focus": [[0.29, 0.08, 0.52, 0.40]],
    },
    {
        "caption": "Document 2: 'The President greets the press in Chicago.' The distance between the documents is the minimum cumulative length of all four arrows - the cheapest way to move every blue word onto a black one.",
        "focus": [[0.695, 0.03, 0.88, 0.80]],
    },
]

d["figure_anim"] = {"figure": fig["file"], "source": fig["caption"], "steps": steps}

with open(P, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")