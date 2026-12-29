#!/usr/bin/env python3
"""Add figure_anim to fsod-icml2020.json (idempotent)."""
import glob
import json

p = glob.glob("data/papers/*/fsod-icml2020.json")[0]
with open(p) as f:
    d = json.load(f)

d["figure_anim"] = {
    "figure": "assets/figs/2003.06957/fig1-two-stage-tfa.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "Two-stage fine-tuning for few-shot object detection. A detector is first trained normally on abundant base-class images, then fine-tuned on just a handful of examples per novel class while most of the network stays frozen.",
        },
        {
            "caption": "Stage one, base training: base images flow through the backbone, the region proposal network, region-of-interest pooling, and the ROI feature extractor into the box classifier and box regressor. Everything is trained end to end on abundant data.",
            "focus": [[0.0, 0.0, 0.5, 1.0]],
        },
        {
            "caption": "Stage two inputs: only a few shots per novel class plus a few base shots are available. These same few images pass through the identical pipeline structure.",
            "focus": [[0.5, 0.1, 0.72, 1.0]],
        },
        {
            "caption": "The shaded block, the backbone and feature extractor, is frozen exactly as trained in stage one. With so few images, letting these layers keep training would overfit immediately, so they serve as a fixed feature extractor.",
            "focus": [[0.58, 0.1, 0.9, 1.0]],
        },
        {
            "caption": "Only the yellow heads, the box classifier and box regressor, are retrained on the few shots. Reweighting the two heads instead of adding new parameters is what lets the detector separate novel from base classes with almost no data.",
            "focus": [[0.84, 0.3, 1.0, 1.0]],
        },
        {
            "caption": "This simple recipe beats dedicated few-shot detectors while staying as easy to train as the original two-stage detector.",
        },
    ],
}

with open(p, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written", p)