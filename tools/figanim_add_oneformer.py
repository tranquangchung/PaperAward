import json

P = "data/papers/vision/oneformer-cvpr2023.json"
with open(P) as f:
    d = json.load(f)

d["figure_anim"] = {
    "figure": "assets/figs/oneformer-cvpr2023/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {
            "caption": "OneFormer's framework: multi-scale features (a), task-conditioned queries inside a Transformer (b), and a multi-stage decoder producing task-dynamic masks and classes for any of the three segmentation tasks (c).",
        },
        {
            "caption": "Backbone and pixel decoder turn the street image into multi-scale feature maps at 1/4, 1/8, 1/16 and 1/32 resolution; the 1/4 map is flattened for the transformer.",
            "focus": [[0.055, 0.19, 0.44, 0.545]],
        },
        {
            "caption": "During training one task is sampled; its sentence is tokenized and passed through an MLP to become the task token $Q_{task}$.",
            "focus": [[0.05, 0.52, 0.30, 0.72]],
        },
        {
            "caption": "Meanwhile the three task texts feed a text mapper, chosen by the sampler $p$, which embeds the selected task into the text query $Q_{text}$.",
            "focus": [[0.025, 0.62, 0.235, 0.89]],
        },
        {
            "caption": "Guided by $Q_{task}$, the transformer produces $N-1$ object queries; stacking $Q_{task}$ back on top yields the final $N$ queries.",
            "focus": [[0.275, 0.51, 0.455, 0.89]],
        },
        {
            "caption": "A query-text contrastive loss pulls $Q_{text}$ and the $N$ queries of the sampled task together, teaching inter-task distinctions during training.",
            "focus": [[0.19, 0.60, 0.425, 0.89]],
        },
        {
            "caption": "A multi-stage, $L$-layer transformer decoder then turns the queries into task-dynamic class and mask predictions.",
            "focus": [[0.46, 0.23, 0.70, 0.51]],
        },
        {
            "caption": "Ground truths of the sampled task supervise training; one unified OneFormer then beats individually trained Mask2Former models on all three tasks.",
            "focus": [[0.70, 0.16, 0.96, 0.63]],
        },
    ],
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")