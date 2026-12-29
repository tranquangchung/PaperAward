import json
P = "data/papers/nlp/hallucinations-tacl2023.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/hallucinations-tacl2023/fig4.png",
    "source": "Figure 4 of the paper",
    "steps": [
        {
            "caption": "Overview: how often a hallucinated translation gets 'reversed' back to the original when the model re-translates, split by hallucination type (oscillatory vs detached) and by model (SMaLL100 and M2M at three sizes) using a same-family fallback."
        },
        {
            "caption": "The vertical axis is the reversal rate: the percentage of hallucinated outputs that flip back when the model is asked to translate again. High values mean the model wavers between two hypotheses rather than committing to the hallucination.",
            "focus": [[0.0, 0.26, 0.17, 0.82]]
        },
        {
            "caption": "SMaLL100 (left panel): oscillatory hallucinations show very high reversal rates (around 85-100 percent) because the model alternates between the source-faithful and hallucinated hypotheses, while detached hallucinations rarely reverse (around 20-30 percent).",
            "focus": [[0.13, 0.14, 0.31, 0.82]]
        },
        {
            "caption": "The three M2M panels (small, medium, large) show the same pattern: oscillatory hallucinations reverse far more often than detached ones, and the gap persists across model scales.",
            "focus": [[0.33, 0.14, 0.95, 0.82]]
        },
        {
            "caption": "The legend maps each color to a hallucination detector model; every model agrees that oscillatory hallucinations are far more reversible than detached ones, which motivates using re-translation consistency to detect and fix hallucinations.",
            "focus": [[0.02, 0.82, 1.0, 0.99]]
        }
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")