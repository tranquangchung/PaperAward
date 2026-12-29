#!/usr/bin/env python3
"""Add figure_anim to beto-emnlp2019.json (idempotent)."""
import glob
import json

p = glob.glob("data/papers/*/beto-emnlp2019.json")[0]
with open(p) as f:
    d = json.load(f)

d["figure_anim"] = {
    "figure": "assets/figs/beto-emnlp2019/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "How little of a multilingual language model can you train and still do well? Each heatmap row is a different fine-tuning recipe, each column a language or task, and the colors show the score relative to fine-tuning everything, with markers for statistical significance.",
        },
        {
            "caption": "Document classification: the top row freezes the whole model and only trains a feedforward layer on its features, yet it beats full fine-tuning on several languages. Training a single middle layer also lands close to the full model.",
            "focus": [[0.0, 0.0, 0.42, 0.3]],
        },
        {
            "caption": "Natural language inference shows the same pattern at larger scale: the feature-freeze row stays competitive across fifteen languages, and single-layer recipes cost a fraction of the compute.",
            "focus": [[0.42, 0.0, 1.0, 0.3]],
        },
        {
            "caption": "The harder structured tasks are where the shortcut breaks down. Dependency parsing needs real fine-tuning: most cells favor updating the model, especially for low-resource languages shown in dark purple.",
            "focus": [[0.0, 0.62, 1.0, 0.99]],
        },
        {
            "caption": "The takeaway: for classification-style tasks, freezing most of the network and tuning a little is enough, but sequence labeling and parsing still deserve the full fine-tuning budget.",
        },
    ],
}

with open(p, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written", p)