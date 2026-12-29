import glob, json

P = glob.glob("data/papers/*/icl-function-classes-neurips2022.json")[0]
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/icl-function-classes-neurips2022/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "The synthetic setup for studying in-context learning of a function class: a transformer is trained on prompts made of input-output pairs sampled from linear functions, then at inference it predicts held-out outputs for a brand-new line."
        },
        {
            "caption": "Training data: each example draws a fresh random line, and the prompt is a list of points on that line, written as alternating input and output values.",
            "focus": [[0.0, 0.0, 0.33, 1.0]]
        },
        {
            "caption": "The auto-regressive model consumes the input and output tokens in order and predicts the next output token at every position — it never sees the line's equation, only the pairs.",
            "focus": [[0.33, 0.1, 0.73, 0.95]]
        },
        {
            "caption": "At inference a new line's points are placed in the prompt, and the model must fill in the missing output marked with the question mark.",
            "focus": [[0.73, 0.0, 1.0, 1.0]]
        },
        {
            "caption": "Trained this way, the transformer's predictions converge to the best linear fit through the shown points as more examples appear — evidence that gradient-descent-like learning can emerge from pure pattern completion."
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written", P)