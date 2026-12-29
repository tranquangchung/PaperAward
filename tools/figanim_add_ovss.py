import json
P = "data/papers/vision/ovss-eccv2022.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/ovss-eccv2022/fig1-overview.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "The two-stage open-vocabulary segmentation framework: a proposal generator finds object regions, and a mask prediction assembly glues encoded crops to text-encoded class names to produce the segmentation map."},
        {"caption": "Stage one: the proposal generator scans the input image and outputs candidate object regions with foreground masks, shown here as the giraffe cropped out on black.", "focus": [[0.01, 0.08, 0.36, 1.0]]},
        {"caption": "Each masked crop is fed through the image encoder, producing image embeddings that describe one object region at a time.", "focus": [[0.33, 0.35, 0.62, 0.95]]},
        {"caption": "In parallel, each class name is written into the prompt template and pushed through the text encoder, yielding a class embedding for every vocabulary word.", "focus": [[0.10, 0.02, 0.65, 0.45]]},
        {"caption": "The assembly module combines the image embeddings, the class embeddings, and the original image to emit the final segmentation map over any vocabulary, seen or unseen.", "focus": [[0.60, 0.28, 0.82, 1.0]]},
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")