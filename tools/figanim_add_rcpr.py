import json
P = "data/papers/vision/rcpr-iccv2013.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/rcpr-iccv2013/fig3.png",
    "source": "Figure 3 of the paper",
    "steps": [
        {"caption": "Two faces are shown with standard feature referencing on top and the paper's line-based referencing on the bottom, illustrating why the new scheme is invariant to large pose and expression changes."},
        {"caption": "Top row: conventional shape-indexed features are anchored to fixed offsets from each landmark. When the head rotates or the expression changes, the blue reference line and the red feature point drift away from the true anatomical location.", "focus": [[0.0, 0.32, 0.53, 0.88]]},
        {"caption": "Zooming in, the small blue line segment marks the reference frame at the nose landmark, and the red dot shows where the feature is sampled; both shift noticeably between the two poses.", "focus": [[0.02, 0.33, 0.28, 0.88]]},
        {"caption": "Bottom row: features are instead referenced as points lying on the line between two landmarks. Because that line follows the underlying anatomy, the sampled position stays consistent even when the pose and expression change dramatically.", "focus": [[0.53, 0.32, 1.0, 0.88]]},
        {"caption": "The same close-up as before: the reference point now rides along the inter-landmark line, so the feature keeps tracking the same facial structure across very different head orientations.", "focus": [[0.78, 0.33, 1.0, 0.88]]},
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")