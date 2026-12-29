import json

P = "data/papers/vision/attributes-iccv2017.json"
with open(P) as f:
    d = json.load(f)

d["figure_anim"] = {
    "figure": "assets/figs/attributes-iccv2017/figf1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "Five LSTM-A variants: three input-order choices on the left (1-3), the shared word-generation chain in the middle, and two joint-training variants on the right (4-5)."},
        {"caption": "Variant 1: attributes alone condition the LSTM, which starts the sentence with the first-word distribution.", "focus": [[0.12, 0.15, 0.25, 0.40]]},
        {"caption": "Variant 2: the image and then the attributes are fed into two chained LSTMs before joining the word-generation chain.", "focus": [[0.12, 0.43, 0.33, 0.68]]},
        {"caption": "Variant 3: the order is swapped - attributes first, then the image - so the sentence starts from a joint visual-semantic context.", "focus": [[0.12, 0.72, 0.33, 0.98]]},
        {"caption": "Middle: the LSTM chain produces words w1, w2, ... one at a time, each drawn from a distribution over the vocabulary, until the sequence ends.", "focus": [[0.28, 0.33, 0.62, 0.70]]},
        {"caption": "Variant 4: attributes and image both train jointly - their hidden states feed the LSTM chain, which also receives the previously generated words.", "focus": [[0.62, 0.15, 1.00, 0.58]]},
        {"caption": "Variant 5: same joint training with the image processed before the attributes, swapping which modality conditions the first word.", "focus": [[0.62, 0.58, 1.00, 0.99]]}
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")