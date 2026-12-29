import json

P = "data/papers/vision/posenet-iccv2015.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/posenet-iccv2015/fig1-teaser.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "PoseNet at a glance: for each scene, one query image is localized by a single forward pass of a convolutional network, with results shown for King's College, Old Hospital, Shop Façade, and St Mary's Church."
        },
        {
            "caption": "Top row: the input images - a monocular query photo of each scene, with no camera calibration or tracking information supplied.",
            "focus": [[0.0, 0.0, 1.0, 0.32]]
        },
        {
            "caption": "Middle row: the pre-built visual reconstruction of the same scenes, rendered from many training views so the network learns how appearance relates to camera position.",
            "focus": [[0.0, 0.33, 1.0, 0.63]]
        },
        {
            "caption": "Bottom row: relocalization - the predicted camera pose is drawn as a red 3D reconstruction registered over the input image, aligning closely with the real scene in all four locations.",
            "focus": [[0.0, 0.64, 1.0, 0.92]]
        },
        {
            "caption": "One network handles diverse conditions - historic architecture, ornate facades, crowded streets, and dramatic lighting changes - all from the same monocular input.",
            "focus": [[0.0, 0.90, 1.0, 1.0]]
        }
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")