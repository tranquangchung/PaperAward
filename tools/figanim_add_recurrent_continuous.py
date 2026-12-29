import json

P = "data/papers/nlp/recurrent-continuous-emnlp2013.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/recurrent-continuous-emnlp2013/fig1-rlm.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "Left: a compact recursive language model — one hidden layer transformed by itself in a loop. Right: the same model unraveled, with the recurrent transformation applied step by step to three successive hidden layers."
        },
        {
            "caption": "The compact view: a single hidden-layer column, fed by an input vector from below and read out through an output arrow. The looping arrow overhead is the recurrent transformation that updates the hidden state from its own previous value.",
            "focus": [[0.0, 0.0, 0.3, 1.0]]
        },
        {
            "caption": "Unraveling starts at the left column: a word input enters the first hidden layer from below, and the layer immediately emits a probability distribution over the next word as an output arrow.",
            "focus": [[0.3, 0.1, 0.49, 1.0]]
        },
        {
            "caption": "Between columns, the recurrent transformation carries the hidden state forward — one horizontal arrow per step replaces the loop of the compact diagram, which is what makes the recursion a stack of identical layers.",
            "focus": [[0.4, 0.28, 0.66, 0.68]]
        },
        {
            "caption": "Each new hidden layer repeats the pattern — take the incoming state, add the new word input, emit a word prediction — so the model can be applied to any depth, shown here unrolled to three layers.",
            "focus": [[0.3, 0.05, 1.0, 1.0]]
        }
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")