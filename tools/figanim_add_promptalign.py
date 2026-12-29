import json

P = "data/papers/vision/promptalign-iccv2023.json"
with open(P) as f:
    d = json.load(f)

d["figure_anim"] = {
    "figure": "assets/figs/promptalign-iccv2023/fig3.png",
    "source": "Figure 3 of the paper",
    "steps": [
        {
            "caption": "ProGrad at a glance: panels (a) and (b) show the two projection rules decided by the angle between gradients, and panel (c) is the full training pipeline where only the prompt is learnable."
        },
        {
            "caption": "Case (a): when the prompt gradient Gd already agrees with the generalization gradient Gg (angle under 90 degrees), ProGrad keeps Gd unchanged.",
            "focus": [[0.03, 0.0, 0.32, 0.52]]
        },
        {
            "caption": "Case (b): when Gd conflicts with Gg (angle over 90 degrees), ProGrad replaces it with the projection of Gd onto the direction orthogonal to Gg, removing the conflicting component.",
            "focus": [[0.03, 0.52, 0.32, 1.0]]
        },
        {
            "caption": "Only the learnable prompt context vectors v1...vM (flame icon) are trainable; both the CLIP text encoder and image encoder stay frozen (snowflake icons), and the ProGrad rule is applied to the prompt's gradients.",
            "focus": [[0.31, 0.02, 0.75, 0.42]]
        },
        {
            "caption": "In the pipeline, an image passes through the frozen image encoder, the text prompt through the frozen text encoder, and cosine similarity combines the two into the prediction p, scored by cross-entropy, KL against the zero-shot prediction, and the label.",
            "focus": [[0.38, 0.02, 1.0, 0.85]]
        },
        {
            "caption": "The legend tracks the three gradient flows through the network: the generalization gradient Gg (purple), the prompt gradient Gd (red dashed), and the projected GProGrad (gold dashed) that actually updates the prompt.",
            "focus": [[0.36, 0.78, 0.92, 1.0]]
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")