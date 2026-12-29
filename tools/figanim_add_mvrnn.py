import json

P = "data/papers/nlp/mv-rnn-emnlp2012.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/mv-rnn-emnlp2012/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {
            "caption": "The matrix-vector recursive neural network composed phrase by phrase. Each word in the sentence carries a pair of representations, and combining them builds the phrase representations that travel up the parse tree."
        },
        {
            "caption": "At the bottom, the words of the sentence are shown with the vector-and-matrix pair attached to each one. The matrix is an ordered set of column vectors that preserves word order, while the plain vector summarizes the word's meaning.",
            "focus": [[0.0, 0.55, 1.0, 1.0]]
        },
        {
            "caption": "Arrows lift the first two words into the first merge node, which holds a phrase vector and a phrase matrix for the two-word phrase. This is the smallest unit where order matters, so the matrix part starts recording the sequence right away.",
            "focus": [[0.0, 0.3, 0.55, 0.8]]
        },
        {
            "caption": "The next node up merges the phrase vector and matrix of the left phrase with the vector of the neighboring word, yielding a new pair for the three-word phrase. The same two-part representation is used at every step, so composition can continue indefinitely up the tree.",
            "focus": [[0.28, 0.08, 0.68, 0.6]]
        },
        {
            "caption": "On the right, the two equations make the merge explicit: the new vector is a nonlinear function of a weighted mix of the child vector times the child matrix and the child matrix times the child vector, while the new matrix stacks a weighted mix of the two children. This is the matrix-vector trick that lets a recursive network keep word order.",
            "focus": [[0.55, 0.05, 1.0, 0.5]]
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")