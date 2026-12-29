import json

P = "data/papers/vision/motionbert-iccv2022.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/motionbert-iccv2022/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {
            "caption": "MotionBERT's backbone at a glance: 2D skeletal joints enter on the left, pass through the Dual-stream Spatio-temporal Transformer (DSTformer), and the model outputs a reconstructed 3D human motion on the right."
        },
        {
            "caption": "Input stage: a sequence of noisy 2D skeletons is embedded by a fully connected (FC) layer, and spatial and temporal positional encodings are added so the network knows which joint and which time step each token comes from.",
            "focus": [[0.0, 0.1, 0.16, 0.95]]
        },
        {
            "caption": "Inside the DSTformer (repeated $N$ times), two parallel streams process the same tokens in opposite order: one stream attends spatially then temporally, the other attends temporally then spatially, and each block keeps a residual skip connection around its attention layers.",
            "focus": [[0.16, 0.03, 0.60, 0.92]]
        },
        {
            "caption": "Zoom into the top stream: the Spatial MHSA (yellow) first aggregates information across joints within each frame, then the Temporal MHSA (green) aggregates across frames for each joint, capturing motion patterns that neither direction alone could see.",
            "focus": [[0.20, 0.22, 0.52, 0.50]]
        },
        {
            "caption": "The two streams produce complementary weights $\\alpha_{ST}$ and $\\alpha_{TS}$, which are combined by an adaptive fusion operator (the plus icon) and pushed through FC layers into the final motion embedding E.",
            "focus": [[0.50, 0.28, 0.71, 0.72]]
        },
        {
            "caption": "Output stage: decoding E yields the estimated 3D motion (colored 3D skeletons), which is compared against ground-truth 3D to supervise pretraining — recovering 3D motion from masked 2D skeletons is the self-supervised signal that makes the backbone transferable.",
            "focus": [[0.70, 0.10, 0.85, 0.98]]
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")