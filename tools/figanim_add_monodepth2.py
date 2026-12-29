import json

P = "data/papers/vision/monodepth2-iccv2019.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/monodepth2-iccv2019/fig3.png",
    "source": "Figure 3 of the paper",
    "steps": [
        {"caption": "System overview: a depth network, a pose network, and three training losses — the novel-view synthesis loss, the appearance loss, and the full-resolution multi-scale loss."},
        {"caption": "Depth network: a fully convolutional encoder-decoder takes a single color image and predicts a per-pixel depth map.", "focus": [[0.02, 0.22, 0.30, 0.70]]},
        {"caption": "Pose network: two consecutive frames are fed through a small convolutional network that predicts the relative camera pose between them, used to warp one frame onto the other.", "focus": [[0.02, 0.70, 0.30, 1.0]]},
        {"caption": "Appearance loss: instead of averaging photometric error across warping candidates, the minimum is taken per pixel, which is robust to moving objects and occlusions.", "focus": [[0.30, 0.0, 0.69, 1.0]]},
        {"caption": "Full-resolution multi-scale loss: a depth map predicted at input resolution is upsampled to full resolution before computing the photometric loss, which sharpens depth edges.", "focus": [[0.69, 0.0, 1.0, 1.0]]},
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")