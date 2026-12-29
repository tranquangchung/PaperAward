import json

P = "data/papers/vision/sparse-structure-selection-eccv2018.json"
with open(P) as f:
    d = json.load(f)

fa = {
    "figure": "assets/figs/sparse-structure-selection-eccv2018/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "The method at a glance: the input flows down through residual functions F1, F2, F3, and every structure carries a learnable scaling factor that later gets pruned when it reaches zero."},
        {"caption": "Each residual block is followed by a scaling gate with factor $\lambda_i$: $\lambda_i = 1$ keeps the block's output, $\lambda_i = 0$ removes it entirely, and all $\lambda_i$ train alongside the weights.",
         "focus": [[0.02, 0.04, 0.29, 0.96]]},
        {"caption": "After training with the L1 penalty, block F3's factor is exactly 0, so the gray block is inactive and marked for pruning.",
         "focus": [[0.10, 0.56, 0.29, 0.80]]},
        {"caption": "Zooming into a kept residual block: its layers are split into groups, and each group gets its own factor - 0.38, 0, and 0.23 here.",
         "focus": [[0.295, 0.17, 0.64, 0.635]]},
        {"caption": "The middle group's factor hit 0, so it turns gray and is deleted; the neighboring groups stay active and survive the pass.",
         "focus": [[0.42, 0.235, 0.535, 0.495]]},
        {"caption": "The same trick applies to the classifier: the gray feature group (factor 0) drops out. One training pass yields a pruned network with nearly unchanged accuracy.",
         "focus": [[0.685, 0.175, 0.955, 0.62]]}
    ]
}
d["figure_anim"] = fa

with open(P, "w") as f:
    json.dump(d, f, indent=1, ensure_ascii=False)
    f.write("\n")
print("added figure_anim with", len(fa["steps"]), "steps")