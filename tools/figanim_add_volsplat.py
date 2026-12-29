import json

P = "data/papers/vision/volsplat-eccv2026.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/volsplat-eccv2026/fig2_pipeline.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {
            "caption": "Overview of VolSplat, a volume-centric feed-forward framework that turns multi-view images into 3D Gaussians: features are lifted into a voxel grid, refined with a sparse 3D decoder, and rendered into novel views."
        },
        {
            "caption": "A multi-view transformer extracts 2D features for each input image, and plane-sweeping builds a per-view cost volume, so matching information across views is available before any geometry is estimated.",
            "focus": [[0.0, 0.0, 0.50, 0.72]]
        },
        {
            "caption": "A depth prediction module consumes the cost volumes and estimates one depth map per view.",
            "focus": [[0.50, 0.03, 0.85, 0.40]]
        },
        {
            "caption": "The predicted depth maps are unprojected into 3D space, gathering the 2D features into a voxel feature grid that anchors the scene geometry in volumetric coordinates.",
            "focus": [[0.50, 0.40, 0.70, 0.74]]
        },
        {
            "caption": "A sparse 3D decoder refines the voxel features with a residual 3D U-Net, and a voxel-aligned prediction head attaches 3D Gaussian parameters to each occupied voxel; novel views are then rendered from these Gaussians.",
            "focus": [[0.66, 0.12, 1.0, 0.75]]
        }
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")