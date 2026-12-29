import json

P = "data/papers/nlp/miml-re-emnlp2012.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/miml-re-emnlp2012/fig3.png",
    "source": "Figure 3 of the paper",
    "steps": [
        {
            "caption": "The graphical model for multi-instance multi-label relation extraction, drawn as a plate diagram. Circles are random variables, arrows are dependencies, and the two nested boxes are plates that repeat the inner structure over instances and over words."
        },
        {
            "caption": "Along the top sits one circle per relation label, with dots for the labels in between. Each label circle receives a direct arrow from the words of the instance, encoding how the presence of a relation depends on the sentence content.",
            "focus": [[0.0, 0.0, 1.0, 0.36]]
        },
        {
            "caption": "The inner plate holds the generative core of the model: an observed input circle at the bottom feeds an upward arrow into a hidden intermediate variable, which in turn points up to every label circle. The plate is repeated for every word of the instance, which is what lets one bag contain many contributing words.",
            "focus": [[0.24, 0.33, 0.76, 0.84]]
        },
        {
            "caption": "At the bottom left, one extra circle for global word information connects with a long arrow into the hidden intermediate variable, so the label decision can also draw on word-level evidence beyond the single instance being scored.",
            "focus": [[0.0, 0.78, 0.5, 1.0]]
        },
        {
            "caption": "The outer plate, labeled at the lower right corner, repeats the whole arrangement once per example in the training set. Unlike a plain classifier, the same example simultaneously explains many labels, which is exactly the multi-instance multi-label structure the model is built to capture.",
            "focus": [[0.55, 0.7, 1.0, 0.95]]
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")