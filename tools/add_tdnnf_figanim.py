import json

P = "data/papers/speech/tdnnf-interspeech2018.json"
with open(P) as f:
    d = json.load(f)
assert d.get("figure_anim") is None

fig = d["paper_figures"][0]
source = fig["caption"]

fa = {
    "figure": fig["file"],
    "source": source,
    "steps": [
        {
            "caption": "One standard feed-forward layer, read from bottom to top: an input layer of units, a fully connected weight matrix, a rectified linear unit, and a batch normalization box. Every input unit connects to every output unit through a single weight matrix W.",
            "focus": None,
        },
        {
            "caption": "At the bottom, the input layer: a row of units (blue dots), with ellipses in the middle standing for however many units the layer actually has. This is the vector the layer transforms.",
            "focus": [[0.52, 0.77, 1.0, 1.0]],
        },
        {
            "caption": "The middle of the diagram is the heart of a standard layer: one dense matrix. The crossing lines show full connectivity - each input unit feeds every output unit - and the label 'Weight matrix W' marks this single learned transformation.",
            "focus": [[0.03, 0.56, 1.0, 0.83]],
        },
        {
            "caption": "Above the connections sits the output layer of units, then the Rectified Linear Unit box: the layer's linear output is passed through ReLU, the standard nonlinearity that keeps the network from collapsing into a single linear map.",
            "focus": [[0.52, 0.32, 1.0, 0.66]],
        },
        {
            "caption": "On top, the Batch Normalization box rescales the activations before they leave the layer. In the factorized design of the paper, this same layout is kept - only the single matrix W is replaced by a constrained pair of matrices.",
            "focus": [[0.52, 0.12, 1.0, 0.50]],
        },
    ],
}

d["figure_anim"] = fa
with open(P, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")