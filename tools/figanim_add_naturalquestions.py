import json

P = "data/papers/nlp/natural-questions-tacl2019.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/natural-questions-tacl2019/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {
            "caption": "The annotation decision process for each Google search query: a chain of yes/no questions decides how every example is labeled, and the percentage on each outcome box is the share of the full training set that ends up that way.",
        },
        {
            "caption": "The annotator starts at the top and first asks whether the query is a good question at all. Queries that fail this first check are set aside as bad questions, which accounts for 14% of the whole corpus.",
            "focus": [[0.02, 0.0, 0.98, 0.32]],
        },
        {
            "caption": "If the query is good, the next diamond asks whether the correct answer is a long passage. If not, the example becomes a no-answer case, the single largest outcome at 37% of the data.",
            "focus": [[0.02, 0.3, 0.98, 0.56]],
        },
        {
            "caption": "Among answerable queries, those whose answer is just yes or no branch off here into the yes/no-answer category, a tiny 1% slice of the corpus.",
            "focus": [[0.02, 0.5, 0.98, 0.76]],
        },
        {
            "caption": "The remaining examples face the last question: is the answer a short span? Short answers make up 35% of the data, while the examples that reach the end with no short span are kept only for long answers, 13% of the corpus.",
            "focus": [[0.0, 0.72, 0.98, 1.0]],
        },
    ],
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")