import json
P = "data/papers/vision/ade20k-cvpr2017.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/ade20k-cvpr2017/fig6.png",
    "source": "Figure 6 of the paper",
    "steps": [
        {"caption": "The Cascade Segmentation Module: one shared backbone feeds three specialized streams (stuff, object, and optionally part) whose outputs are combined into a full scene parse."},
        {"caption": "The input image (384x384x3) is first encoded by a stack of downsampling layers into a compact 96x96x256 feature map that all streams share.", "focus": [[0.0, 0.0, 0.31, 0.62]]},
        {"caption": "The stuff stream (green blocks) predicts a dense 48x48x4096 feature map for amorphous regions such as road, sky, and wall, decoded into the stuff segmentation.", "focus": [[0.24, 0.0, 0.77, 0.32]]},
        {"caption": "The object stream (magenta blocks) predicts 48x48x4096 features for countable things; it is combined with the stuff output via the objectness map (circled multiplication) to produce the object score map.", "focus": [[0.24, 0.3, 0.87, 0.62]]},
        {"caption": "Below the dashed line, the optional part stream (tan blocks) adds part-level features, combined with the objectness map to give part segmentation.", "focus": [[0.24, 0.62, 0.85, 1.0]]},
        {"caption": "On the right, the final scene segmentation merges the color-coded stuff and object results, while part segmentation highlights human body parts.", "focus": [[0.84, 0.0, 1.0, 1.0]]}
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")