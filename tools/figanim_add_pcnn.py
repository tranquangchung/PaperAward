import json

P = "data/papers/nlp/pcnn-emnlp2015.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/pcnn-emnlp2015/fig3.png",
    "source": "Figure 3 of the paper",
    "steps": [
        {
            "caption": "The piecewise convolutional network reads a sentence that names two entities — here \"Kojo Annan\" and \"Kofi Annan\" — and turns it into a relation label in four stages: vector representation, convolution, piecewise max pooling, and a final softmax classifier."
        },
        {
            "caption": "Each word of the sentence becomes two input features: a learned word embedding and a learned relative-position embedding, stacked into the tall grid on the left. The two entity mentions are highlighted so the network can see exactly where each entity sits in the sentence.",
            "focus": [[0.0, 0.0, 0.4, 1.0]]
        },
        {
            "caption": "Three convolution filters — drawn as the green, blue, and orange stacks — slide across the whole sentence. Each filter produces one activation per word, giving three parallel activation tracks that cover every possible pair of word positions.",
            "focus": [[0.3, 0.0, 0.62, 1.0]]
        },
        {
            "caption": "This is the key idea: the sentence is cut into segments by the two entity markers, and each track's activations are max-pooled separately within each segment. Words before, between, and after the entities therefore contribute to different pooled features, so the model keeps track of which words sit where relative to the entities.",
            "focus": [[0.55, 0.0, 0.8, 1.0]]
        },
        {
            "caption": "The pooled features from all segments and tracks are concatenated and fed to a softmax classifier, which outputs the relation type for the entity pair — for example, a father–son relation in this example sentence.",
            "focus": [[0.7, 0.0, 1.0, 1.0]]
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")