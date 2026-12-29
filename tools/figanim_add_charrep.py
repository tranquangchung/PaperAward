import json
P = "data/papers/ml/charrep-pos-icml2014.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/charrep-pos-icml2014/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "Character-level feature extraction: the letters of a word are turned into a fixed-size vector by character-parallel convolution and max pooling."},
        {"caption": "Each character in the word (spelled here as c, l, e, a, r, l, y) starts as a column of character-embedding features, padded with boundary symbols on both sides.", "focus": [[0.05, 0.03, 0.98, 0.4]]},
        {"caption": "All character columns are projected through a single shared hidden layer (a weight vector and a bias applied to each character), so every position passes through the same transformation.", "focus": [[0.2, 0.32, 0.85, 0.55]]},
        {"caption": "A stack of convolutional filter columns then slides over the projected characters, each producing activations across positions, like classic image convolution over letters.", "focus": [[0.08, 0.5, 0.88, 0.8]]},
        {"caption": "Max pooling takes the strongest activation per filter, collapsing the varying word length into one fixed-size character vector for downstream models.", "focus": [[0.03, 0.78, 0.97, 0.97]]}
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")