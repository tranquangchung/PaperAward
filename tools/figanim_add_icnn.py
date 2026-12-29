import glob, json

P = glob.glob("data/papers/*/icnn-icml2017.json")[0]
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/icnn-icml2017/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "A fully input convex neural network: hidden states are chained left to right, but the raw input is also re-injected at every layer, and all weight matrices are constrained to be nonnegative so the output stays convex in the input."
        },
        {
            "caption": "The input vector sits at the far left and first passes through its own weight matrix to produce the initial hidden state.",
            "focus": [[0.0, 0.0, 0.32, 1.0]]
        },
        {
            "caption": "The hidden representations then propagate through a chain of linear maps, one matrix per layer, ending in the final layer's output.",
            "focus": [[0.25, 0.0, 1.0, 0.6]]
        },
        {
            "caption": "The long arrows along the bottom are the key structural trick: the input bypasses the chain and feeds every later layer through its own separate weights, keeping the input's influence linear-friendly at every depth.",
            "focus": [[0.0, 0.55, 1.0, 1.0]]
        },
        {
            "caption": "With biases dropped and every layer's linear weights nonnegative, convexity of the output in the input is guaranteed by construction — the constraint that makes training and inference with convexity well-behaved."
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written", P)