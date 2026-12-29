import json

P = "data/papers/ml/dropout-jmlr2014.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/dropout-jmlr2014/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "The dropout model side by side: on the left a standard neural net with two hidden layers where every unit connects to every unit of the next layer; on the right the thinned network that remains after applying dropout."
        },
        {
            "caption": "In the standard net, five input units feed two hidden layers of five units each and a single output unit; the arrows show a fully connected feedforward structure with no unit ever switched off.",
            "focus": [[0.0, 0.0, 0.5, 1.0]]
        },
        {
            "caption": "Applying dropout randomly removes units from the network: a unit is kept with a fixed probability and dropped otherwise, so each training example sees a different thinned architecture.",
            "focus": [[0.53, 0.0, 1.0, 1.0]]
        },
        {
            "caption": "The removed units are drawn as crossed-out dashed circles; all arrows that touch a removed unit disappear, so no information flows through it during this forward pass.",
            "focus": [[0.55, 0.3, 0.92, 0.95]]
        },
        {
            "caption": "The surviving units keep their weights but now connect sparsely, with edges skipping layers and fanning into fewer neighbors; averaging predictions over many such thinned nets approximates training one exponentially large ensemble."
        }
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")