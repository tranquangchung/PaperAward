import json

P = "data/papers/nlp/ibm2reparam-naacl2013.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/ibm2reparam-naacl2013/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "The reparameterized IBM Model 2: on the left, the generative process written as equations; on the right, a picture of an alignment matrix between a six-word source sentence and a five-word target sentence."
        },
        {
            "caption": "Everything starts from a given source sentence and target sentence, whose lengths fix the geometry, plus three parameters: a fixed probability for aligning to null, a sharpness parameter that controls how strongly position matters, and a word translation model.",
            "focus": [[0.05, 0.0, 0.62, 0.18]]
        },
        {
            "caption": "A distance function measures how far apart two word positions are after normalizing each by its sentence length, so the function compares relative positions rather than absolute indices.",
            "focus": [[0.08, 0.16, 0.6, 0.32]]
        },
        {
            "caption": "For each target word, the alignment distribution either sends it to the null position with the fixed probability, or spreads the remaining probability over source positions in proportion to an exponential of the sharpness times the negative distance, normalized over all positions.",
            "focus": [[0.0, 0.3, 0.62, 0.66]]
        },
        {
            "caption": "The generative process then samples one alignment for every target word from this distribution, and generates each target word from the translation model given its aligned source word.",
            "focus": [[0.05, 0.65, 0.62, 0.85]]
        },
        {
            "caption": "On the right, the same process visualized: columns are the six source positions plus a null column, rows are the five target words, and darker cells mark higher alignment probability; the arrows show how neighboring target words compete for adjacent source positions, which is what this reparameterization makes the model reason about.",
            "focus": [[0.62, 0.0, 1.0, 1.0]]
        }
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")