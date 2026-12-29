import json

P = "data/papers/nlp/inherent-disagreements-tacl2019.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/inherent-disagreements-tacl2019/fig5-context-disagreement.png",
    "source": "Figure 5 of the paper",
    "steps": [
        {
            "caption": "Two stacked violin plots compare how much people disagree about the acceptability of word lists, sentences, and paragraphs, under two different models of human ratings."
        },
        {
            "caption": "Top panel: variance of the human ratings for each context type. The word-level violins are narrow and peak low, sentence-level ones are a bit wider, and paragraph-level ones are the widest with the highest medians, so longer contexts show more inherent disagreement.",
            "focus": [[0.25, 0.0, 0.78, 0.5]]
        },
        {
            "caption": "At the word level the distribution of variance is tightly concentrated, while at the paragraph level it stretches far upward toward one, the maximum possible variance.",
            "focus": [[0.3, 0.02, 0.77, 0.5]]
        },
        {
            "caption": "Bottom panel: the change in log likelihood when the ratings are modeled with a mixture of components instead of a single component, for each context type.",
            "focus": [[0.25, 0.5, 0.78, 1.0]]
        },
        {
            "caption": "For words the distribution of the gain is narrow and centered near zero, but for sentences and paragraphs it is much wider and reaches far higher values, showing that longer contexts benefit much more from a richer uncertainty model.",
            "focus": [[0.55, 0.52, 0.77, 0.98]]
        }
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")