import json

P = "data/papers/nlp/ppdb-naacl2013.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/ppdb-naacl2013/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "Bilingual pivoting extracts phrase paraphrases: phrases in two languages are treated as paraphrases when they translate each other and appear in matching sentence contexts. Here a column of candidate phrases sits in the yellow box, linked by dashed lines to sentence contexts on the left and right."
        },
        {
            "caption": "The yellow center column stacks the candidate phrases: an English phrase 'thrown into jail', two identical German phrases 'festgenommen', and the English paraphrase 'imprisoned'. Identical strings in the pivot language act as the bridge between languages.",
            "focus": [[0.34, 0.05, 0.68, 0.97]]
        },
        {
            "caption": "Top row: the English context '... 5 farmers were ... in Ireland ...' surrounds the phrase 'thrown into jail', while the German row '... funf Landwirte ... weil ...' shows the same event expressed with the pivot phrase 'festgenommen'. Matching contexts in both languages tell us the two phrases mean the same thing.",
            "focus": [[0.0, 0.1, 1.0, 0.6]]
        },
        {
            "caption": "Bottom rows: a second English context '... oder wurden ... or have been ...' pairs with the second 'festgenommen' and the phrase 'imprisoned', followed by contexts '..., gefoltert ...' and '..., tortured ...'. Because both 'imprisoned' and 'or have been' line up with the same German pivot phrase, they are harvested as phrase-level paraphrases of each other.",
            "focus": [[0.0, 0.55, 1.0, 0.97]]
        }
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")