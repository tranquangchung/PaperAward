import json

P = "data/papers/vision/scrdet-iccv2019.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/scrdet-iccv2019/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "SCRDet detector for remote sensing: multi-scale features from the backbone pass through three stages — Scale Fusion Network (SF-Net) to enrich small-object features, Multi-Dimensional Attention Network (MDA-Net) to suppress clutter, and a rotation branch that predicts oriented boxes in addition to horizontal ones.",
        },
        {
            "caption": "SF-Net (left): the higher-level feature maps are upsampled and combined by an Inception Module, then fused with the low-level map to produce feature map F3 with a small spatial aperture but rich detail for tiny objects.",
            "focus": [[0.16, 0.0, 0.34, 1.0]],
        },
        {
            "caption": "MDA-Net (middle): F3 is processed in parallel by a pixel attention branch and a channel attention branch; the two attention maps are multiplied back onto the features to attenuate complex background clutter around objects.",
            "focus": [[0.34, 0.0, 0.53, 1.0]],
        },
        {
            "caption": "Rotation Branch (right): the refined features feed a region proposal network and a parallel rotation prediction path; after region-of-interest alignment the pooled features go to a classifier head for orientation and to a regression head for box coordinates.",
            "focus": [[0.53, 0.0, 0.95, 1.0]],
        },
        {
            "caption": "Far right: a satellite image of a harbor with densely packed ships illustrates the target scenario — small, cluttered, arbitrarily oriented objects in remote sensing imagery.",
            "focus": [[0.95, 0.0, 1.0, 1.0]],
        },
    ],
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")