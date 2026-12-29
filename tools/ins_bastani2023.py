import json

P = "data/papers/vision/bastani2023-iccv2023.json"
anim = {
    "figure": "assets/figs/bastani2023-iccv2023/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {
            "caption": "SatLASNet encodes a time series of satellite images with one shared backbone and predicts each label type through a separate decoder head.",
            "focus": []
        },
        {
            "caption": "The input is the same location imaged in different years (2016, 2018, 2020), stacked as a time series of satellite images.",
            "focus": [[0.0, 0.29, 0.15, 0.95]]
        },
        {
            "caption": "Every image passes through the same Swin Transformer encoder, producing feature maps per timestep.",
            "focus": [[0.153, 0.339, 0.261, 0.924]]
        },
        {
            "caption": "Temporal max pooling merges the encoder features across all timesteps into one representation.",
            "focus": [[0.289, 0.549, 0.381, 0.712]]
        },
        {
            "caption": "The pooled features are distributed into multi-scale feature maps at four resolutions.",
            "focus": [[0.398, 0.37, 0.537, 0.78]]
        },
        {
            "caption": "Seven separate decoder heads each predict one label type, from segmentation masks to polygon detection.",
            "focus": [[0.576, 0.315, 0.778, 0.948]]
        },
        {
            "caption": "Two example outputs shown: a water versus developed segmentation map and building polygons; jointly trained heads make one backbone useful for many tasks.",
            "focus": [[0.788, 0.315, 0.943, 0.948]]
        }
    ]
}

s = open(P).read()
assert '"figure_anim"' not in s, "figure_anim already present"
i = s.rstrip().rfind("}")
body = ',\n "figure_anim": ' + json.dumps(anim, indent=1).replace("\n", "\n ") + "\n"
out = s[:i] + body + s[i:]
d = json.loads(out)
assert "figure_anim" in d
open(P, "w").write(out)
print("inserted, steps:", len(d["figure_anim"]["steps"]))