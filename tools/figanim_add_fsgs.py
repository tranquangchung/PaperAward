import json

P = "data/papers/vision/fsgs-eccv2024.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/fsgs-eccv2024/fig2-pipeline.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {
            "caption": "FSGS builds a 3D Gaussian Splatting scene from just a handful of photos: it initializes 3D Gaussians, densely duplicates them where supervision is missing, and trains them so novel views render in real time."
        },
        {
            "caption": "Sparse input stage: a few images of the scene are passed through Structure-from-Motion (SfM), which estimates camera poses (top row of small frustums) and a sparse cloud of 3D points (bottom) used to initialize the Gaussians.",
            "focus": [[0.0, 0.02, 0.16, 0.97]]
        },
        {
            "caption": "The core idea — proximity-guided Gaussian unpooling: where no training photo covers a region, the scene is under-constrained, so new Gaussians are duplicated next to existing ones (dark blue) and their placement is guided toward plausible geometry (light green) using predicted depth.",
            "focus": [[0.17, 0.04, 0.34, 0.55]]
        },
        {
            "caption": "Each training view is rendered by projecting and rasterizing the Gaussians, producing an RGB image and a depth map that are compared against the ground-truth photo (GT) when available.",
            "focus": [[0.30, 0.04, 0.60, 0.53]]
        },
        {
            "caption": "Two losses drive optimization: L1 + SSIM losses on the rendered RGB image, plus a depth correlation term that aligns predicted depth with the depth guided by the foundation model — this is what keeps unpooled Gaussians in geometrically sensible places.",
            "focus": [[0.33, 0.52, 0.56, 0.97]]
        },
        {
            "caption": "After training, the optimized Gaussians (right) render the scene along arbitrary camera paths in real time, turning sparse captures into an explorable 3D scene.",
            "focus": [[0.72, 0.46, 1.0, 0.98]]
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")