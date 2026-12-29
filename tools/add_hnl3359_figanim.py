import json

P = "data/papers/nlp/hnl3359.json"
d = json.load(open(P))
assert d.get("figure_anim") is None, "figure_anim already set"
fig = d["paper_figures"][0]
assert fig["file"] == "assets/figs/hnl3359/fig1_homepage_example.png", fig["file"]

steps = [
    {
        "caption": "Two panels side by side: (a) an example Microsoft News homepage on the left, (b) the text fields of an example news article on the right, connected by a red dashed callout.",
        "focus": None,
    },
    {
        "caption": "Panel (a): the Microsoft News homepage — a large hero story on top and a grid of recommended news tiles below, each tile pairing a thumbnail with a headline and its source.",
        "focus": [[0.035, 0.015, 0.500, 0.950]],
    },
    {
        "caption": "Close-up of the hero slot: a full-width CBS News story, \"NASA discovery fuels hopes in search for life beyond Earth\" — the biggest placement on the homepage.",
        "focus": [[0.043, 0.043, 0.342, 0.537]],
    },
    {
        "caption": "The dashed red box marks the article to open: \"Tomlin on brawl: We 'accept responsibility'\" from Sports of Blogitude, sitting in the recommendation column.",
        "focus": [[0.335, 0.532, 0.500, 0.712]],
    },
    {
        "caption": "Panel (b): texts in the example news article, laid out as a table with four labeled rows — Title, Category, Abstract, and Body.",
        "focus": [[0.553, 0.042, 0.994, 0.950]],
    },
    {
        "caption": "Close-up of the Body row: the article's full text, beginning \"Tomlin opened his weekly news conference by addressing the issue head on.\"",
        "focus": [[0.553, 0.468, 0.994, 0.882]],
    },
]

d["figure_anim"] = {"figure": fig["file"], "source": fig["caption"], "steps": steps}
with open(P, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")