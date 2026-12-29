import json

P = "data/papers/vision/lshr-iccv2017.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/lshr-iccv2017/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "The low-shot learning benchmark runs in two phases: first a representation is learned from base classes with many examples, then a classifier for both base and novel classes is built with only a few examples per novel class.",
        },
        {
            "caption": "Top left: base classes supply stacks of many training images per category, providing the abundant supervision used to learn the initial representation.",
            "focus": [[0.0, 0.0, 0.55, 0.5]],
        },
        {
            "caption": "Top right: novel classes contribute only a handful of training examples each, which is the scarcity the method must overcome.",
            "focus": [[0.55, 0.0, 1.0, 0.5]],
        },
        {
            "caption": "Bottom left: representation learning on the base-class images feeds a feature extractor, producing the embeddings that later low-shot stages operate on.",
            "focus": [[0.0, 0.5, 0.45, 1.0]],
        },
        {
            "caption": "Bottom middle: low-shot learning combines the learned features with the few novel-class examples to train the classifier.",
            "focus": [[0.45, 0.5, 0.65, 1.0]],
        },
        {
            "caption": "Bottom right: the final classifier handles both base and novel categories, assigning test images to any of the classes.",
            "focus": [[0.65, 0.4, 1.0, 1.0]],
        },
    ],
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")