import json

P = "data/papers/ml/ctrl-world-iclr2026.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/ctrl-world-iclr2026/fig2_architecture.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {"caption": "Full architecture overview: Ctrl-World turns multi-view camera observations into a controllable world model that predicts a robot's future while being steered by action commands."},
        {"caption": "Along the timeline, past frames are kept as a sparse history of clean tokens, while the future is a noised sequence the model must denoise under the robot's action commands.", "focus": [[0.0, 0.02, 0.80, 0.35]]},
        {"caption": "Multi-view camera images are encoded into tokens, and the conditioning combines history poses plus the robot's action-chunk poses as spatial tokens with CLIP semantic tokens for visual context.", "focus": [[0.02, 0.40, 0.38, 0.95]]},
        {"caption": "A stack of spatial and temporal transformers repeatedly refines the tokens: the spatial transformer processes each frame independently while the temporal transformer shares information across frames, jointly denoising the sparse history and the noised future.", "focus": [[0.38, 0.28, 0.63, 0.98]]},
        {"caption": "Frame-level cross-attention ties each view's history tokens to their action-conditioned counterparts, aligning the conditioning signal with the future being generated.", "focus": [[0.70, 0.28, 1.0, 0.82]]},
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")