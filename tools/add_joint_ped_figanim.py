import json

path = "data/papers/vision/joint-pedestrian-iccv2013.json"
with open(path) as f:
    d = json.load(f)
assert d.get("figure_anim") is None, "figure_anim already set"

fa = {
    "figure": "assets/figs/joint-pedestrian-iccv2013/fig2-architecture.png",
    "source": (
        "Overview of our deep model. Image data is convolved with 64 9 × 9 × 3 "
        "filters and averagely pooled to obtain 64 feature maps. The feature maps are then "
        "processed by the second convolutional layer and the deformation layer to obtain 20 "
        "part scores. Finally the visibility reasoning model is used to estimate the "
        "detection label y."
    ),
    "steps": [
        {
            "caption": (
                "The full pipeline for pedestrian detection, read left to right: two "
                "convolutional layers with average pooling extract features, a deformation "
                "layer scores body parts, and a visibility reasoning model turns the part "
                "scores into the detection label y."
            ),
            "focus": None,
        },
        {
            "caption": (
                "Feature extraction: the image data (28$\\times$84$\\times$3) is convolved with "
                "64 9$\\times$9$\\times$3 filters, then 4$\\times$4 average pooling shrinks the "
                "20 76$\\times$64 filtered data map into a compact feature map - learned "
                "appearance features replace hand-crafted ones."
            ),
            "focus": [[0.08, 0.15, 0.46, 1.0]],
        },
        {
            "caption": (
                "Deformation handling: the second convolutional layer produces 5 19$\\times$64 "
                "extracted feature maps, and the deformation layer convolves them with part "
                "filters to yield 20 5$\\times$20 part detection maps, one per body part."
            ),
            "focus": [[0.40, 0.15, 0.68, 1.0]],
        },
        {
            "caption": (
                "Occlusion handling: the 20 part scores feed the visibility reasoning and "
                "classification layers, which infer which parts are visible under occlusion "
                "and combine everything into the final detection label y."
            ),
            "focus": [[0.60, 0.10, 1.0, 1.0]],
        },
    ],
}

d["figure_anim"] = fa
with open(path, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")