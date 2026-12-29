import json
P = "data/papers/nlp/pure-naacl2021.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/pure-naacl2021/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "PURE is a structured prediction model that extracts entities and relations jointly, treating both tasks as one tagging problem over the sentence."},
        {"caption": "The entity model tags each token with BIO-style labels; a contiguous span such as the word forming the entity Method is marked with begin, middle, and end tags.", "focus": [[0.0, 0.0, 1.0, 0.31]]},
        {"caption": "The relation model then classifies pairs of predicted entity spans: here the two Method spans are linked by a hyponym-of relation.", "focus": [[0.0, 0.33, 1.0, 0.58]]},
        {"caption": "Relation labels span arbitrary text regions, so a used-for relation can connect an entity in one clause with an entity type marker further along the sentence.", "focus": [[0.0, 0.60, 1.0, 0.79]]},
        {"caption": "Because everything is tags, the model computes all entity labels and all candidate relation labels in a single batched pass instead of a sequential pipeline.", "focus": [[0.0, 0.80, 1.0, 1.0]]},
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")