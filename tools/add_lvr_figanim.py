import json

path = "data/papers/vision/large-vocab-retrieval-cvpr2007.json"
with open(path) as f:
    d = json.load(f)
assert d.get("figure_anim") is None

fa = {
    "figure": "assets/figs/large-vocab-retrieval-cvpr2007/fig4.png",
    "source": "Examples of searching the 5K dataset for: (a) All Soul\u2019s College. (b) Bridge of sighs, Hertford College. (c) Ashmolean Museum. (d) Bodleian window. The query is shown on the left, with selected top ranked retrieved images shown to the right. All results displayed are returned before the first false positive for each query.",
    "steps": [
        {
            "caption": "Search quality on a 5K landmark database: each row is one query (leftmost image) with a yellow box marking the target object, and its top-ranked retrievals to the right. Every image shown was returned before the first false positive, so all four queries stay clean deep into the ranking.",
            "focus": None,
        },
        {
            "caption": "Row (a): the query is the west towers of All Soul\u2019s College. The matcher finds the same towers under night lighting, seen through arches, framed by ironwork, or from rotated angles \u2014 the tall symmetric facade survives all of it.",
            "focus": [[0.0, 0.0, 1.0, 0.26]],
        },
        {
            "caption": "Row (b): the query crops the Bridge of Sighs at Hertford College down to its arched span. Retrievals include the bridge from the street below, oblique side views, and shots where tourists occupy the foreground \u2014 occlusion and viewpoint change do not break the match.",
            "focus": [[0.0, 0.26, 1.0, 0.53]],
        },
        {
            "caption": "Row (c): the Ashmolean Museum query marks the pediment above the columns. Results range from frontal daytime photos to strongly tilted close-ups and a night shot, all ranking the correct facade first.",
            "focus": [[0.0, 0.53, 1.0, 0.79]],
        },
        {
            "caption": "Row (d): a small Bodleian window on a large wall is the hardest case \u2014 the target is a tiny fraction of the query image. Even so, every retrieved image before the first false positive has the right window boxed, including a wide fisheye view and a sun-glared frontal shot.",
            "focus": [[0.0, 0.79, 1.0, 1.0]],
        },
    ],
}

d["figure_anim"] = fa
with open(path, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")