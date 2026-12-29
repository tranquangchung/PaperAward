import json

P = "data/papers/nlp/neural-depparser-emnlp2014.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/neural-depparser-emnlp2014/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {
            "caption": "The transition-based parser as one neural network: a configuration of stack and buffer feeds an input layer of embeddings, which is scored by a hidden layer and a softmax layer, with the defining formula for each layer written beside it on the left.",
        },
        {
            "caption": "At the bottom, the configuration itself: the stack holds words already shifted into the tree (ROOT, has, good, here tagged with their parts of speech) and the buffer holds the rest (control and remaining words). A drawn arrow shows one pending dependency arc of type nsubj from He to PRP.",
            "focus": [[0.1, 0.6, 0.9, 1.0]],
        },
        {
            "caption": "The input layer turns that configuration into a flat vector: learned embedding groups for words (left, over the stack), parts of speech (middle), and arc labels (right, over the buffer), concatenated in order.",
            "focus": [[0.33, 0.28, 0.93, 0.5]],
        },
        {
            "caption": "The hidden layer combines three learned contributions — word, part-of-speech, and label information — through separate weight matrices plus a bias, then applies a cubed nonlinearity to produce a single hidden vector.",
            "focus": [[0.44, 0.16, 0.8, 0.33]],
        },
        {
            "caption": "The hidden vector is multiplied by an output weight matrix and passed through a softmax, giving a probability distribution over all possible parser actions (shift, left-arc, right-arc, and reduce).",
            "focus": [[0.0, 0.0, 0.36, 0.18]],
        },
        {
            "caption": "Read together, the three boxed formulas on the left are the whole model: input embeddings stacked per word, one hidden layer with its weight matrices, and the final softmax scoring — everything else in the figure is bookkeeping of where each piece lives in the configuration.",
            "focus": [[0.0, 0.0, 0.36, 0.5]],
        },
    ],
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")