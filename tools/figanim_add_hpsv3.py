import json

P = "data/papers/vision/hpsv3-iccv2025.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/hpsv3-iccv2025/fig2-framework.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {
            "caption": "Overview of the whole pipeline: the top half builds the HPDv3 preference dataset by ranking images from real photos and four generative models with a rich caption, while the bottom half shows how the HPSv3 scorer turns an image and its caption into a calibrated score via a vision-language encoder, two MLP heads, and uncertainty-aware ranking."
        },
        {
            "caption": "Top: the HPDv3 dataset — one prompt yields images from a real photograph and generators FLUX, Infinity, SD3 and SDXL, and annotators produce a strict ranking (real image ranked best) together with a detailed caption describing the scene.",
            "focus": [[0.0, 0.0, 1.0, 0.47]]
        },
        {
            "caption": "Bottom left: at scoring time the candidate image and its text caption are fed together into a vision-language model encoder, which produces rich semantic feature vectors for each input.",
            "focus": [[0.05, 0.50, 0.55, 1.0]]
        },
        {
            "caption": "Bottom right: the pooled features pass through MLP heads that emit raw preference scores — 6.2 for the better image and -2.1 for the worse one.",
            "focus": [[0.55, 0.50, 1.0, 1.0]]
        },
        {
            "caption": "Center: the uncertainty-aware ranking module combines the two MLP score streams, calibrating them into a final scalar score that correlates with human judgment.",
            "focus": [[0.60, 0.60, 0.97, 0.90]]
        }
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")