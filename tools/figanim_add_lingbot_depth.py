import json

P = "data/papers/vision/lingbot-depth-eccv2026.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/lingbot-depth-eccv2026/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {
            "caption": "Masked depth modeling pipeline: the scene RGB image and the raw sensor depth map are both split into patch grids; depth patches whose sensor measurement is missing or unreliable become masked tokens while valid measurements become depth tokens; all tokens enter a transformer encoder that reconstructs a complete, dense depth map.",
        },
        {
            "caption": "Left column, the two inputs: the top image is the RGB frame cut into uniform patches (contextual tokens); the bottom grid is the coarser sensor depth map, where gray cells mark locations without a reliable measurement and colored cells carry valid depth values.",
            "focus": [[0.0, 0.0, 0.34, 1.0]],
        },
        {
            "caption": "Token preparation: each valid sensor patch becomes a depth token, while patches with missing measurements are turned into masked tokens that the model must predict from context; the two token streams are concatenated before the encoder.",
            "focus": [[0.34, 0.0, 0.48, 1.0]],
        },
        {
            "caption": "A vision transformer encoder jointly attends over contextual and depth tokens, fusing appearance with the partially observed geometry and recovering the masked depth values through the self-attention layers.",
            "focus": [[0.46, 0.0, 0.60, 1.0]],
        },
        {
            "caption": "The right column shows the outputs: the encoder's latent depth tokens are decoded into a full dense depth map, and the reference depth (with its own invalid regions in black) is kept alongside for comparison, illustrating the reconstruction of missing sensor measurements.",
            "focus": [[0.63, 0.0, 1.0, 1.0]],
        },
    ],
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")