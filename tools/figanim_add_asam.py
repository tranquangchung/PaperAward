import json

P = "data/papers/ml/asam-icml2021.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/asam-icml2021/fig3_trajectories.png",
    "source": "Figure 3 of the paper",
    "steps": [
        {"caption": "Training trajectories of SAM and ASAM in a two-dimensional weight space, drawn over the loss contours of the training objective."},
        {"caption": "Each curve is a constant-loss contour of the loss as a function of the two weight coordinates; lower contours toward the top-right corner mean smaller loss.", "focus": [[0.15, 0.02, 1.0, 0.5]]},
        {"caption": "Blue dots trace SAM and orange dots trace ASAM; each run starts near the top, climbs to a maximization point, then descends to a star-marked endpoint.", "focus": [[0.13, 0.55, 0.45, 0.8]]},
        {"caption": "For the left pair, both optimizers follow nearly the same path: the ascent lands near the same point and the descent ends at the star, showing ASAM matches SAM here.", "focus": [[0.5, 0.2, 0.72, 0.85]]},
        {"caption": "The stars mark the low-loss endpoints reached after the second, descent phase of the two-step update.", "focus": [[0.5, 0.7, 0.9, 0.98]]},
        {"caption": "For the right pair, ASAM's ascent point is farther from SAM's, illustrating how the adaptive normalization changes which worst-case perturbation direction is followed.", "focus": [[0.7, 0.45, 0.92, 0.95]]},
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")