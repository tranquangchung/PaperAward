import json

P = "data/papers/nlp/chsim-acl2020.json"
with open(P) as f:
    d = json.load(f)

d["figure_anim"] = {
    "figure": "assets/figs/chsim-acl2020/fig3.png",
    "source": "Figure 3 of the paper",
    "steps": [
        {
            "caption": "The full CH-SIMS model: three modality subnetworks feed both unimodal heads and a fused multimodal head."
        },
        {
            "caption": "Bottom: text, audio, and video inputs each pass through their own SubNet (LSTM for text, DNNs for audio and video).",
            "focus": [[0.04, 0.65, 0.97, 0.96]]
        },
        {
            "caption": "Each SubNet produces a unimodal representation, drawn as a row of colored circles in its modality's color.",
            "focus": [[0.06, 0.55, 0.92, 0.65]]
        },
        {
            "caption": "Center: all three representations feed the yellow Feature Fusion Network, which models cross-modal interactions.",
            "focus": [[0.32, 0.32, 0.64, 0.50]]
        },
        {
            "caption": "Top: four FC layers give the predictions Yt, Ya, and Yv from the unimodal representations, and Ym from the fused one.",
            "focus": [[0.08, 0.12, 0.90, 0.32]]
        },
        {
            "caption": "The rounded box previews the emotion labels the model predicts, from happy faces to sad ones and more.",
            "focus": [[0.34, 0.04, 0.62, 0.18]]
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")