import json

P = "data/papers/vision/structured-forests-iccv2013.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/structured-forests-iccv2013/fig2_bsd_qual.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {"caption": "Edge-detection results on the BSDS500 dataset, arranged as four rows for three scenes: a picnic group, a farm with a dog, and two coyotes. The rows compare human annotation with two automated detectors."},
        {"caption": "The top row holds the original photographs, showing cluttered textures, foliage and animals whose outlines blur into the background.", "focus": [[0.03, 0.03, 0.96, 0.25]]},
        {"caption": "The second row shows the hand-drawn ground-truth contours that any detector is judged against.", "focus": [[0.03, 0.25, 0.96, 0.45]]},
        {"caption": "The third row is the output of SCG, a previously published structured-prediction edge detector; its maps stay thin and miss much of the fine structure.", "focus": [[0.03, 0.45, 0.96, 0.67]]},
        {"caption": "The last row is the paper's structured-forest detector with multi-scale features: the contours become thicker, cleaner and trace object boundaries such as the coyotes' ears and legs that the other rows lose.", "focus": [[0.03, 0.67, 0.96, 0.89]]},
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")