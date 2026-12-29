import json

P = "data/papers/nlp/cot-valve-acl2025.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/cot-valve-acl2025/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {"caption": "CoT-Valve turns reasoning length into a knob: starting from short and long CoT models, it builds a mixed dataset and trains a LoRA valve that controls how much reasoning a model produces."},
        {"caption": "Stage 1: from a short-CoT system, finetuning or distilling gives intermediate models; the parameter delta between the finetuned long and short CoT models captures the direction from short to long reasoning.", "focus": [[0.0, 0.0, 0.34, 1.0]]},
        {"caption": "Stage 2: following that delta, the long model is scaled up to synthesize longer reasoning paths and down to synthesize shorter and medium ones, producing the MixChain dataset of long-to-short reasoning data.", "focus": [[0.35, 0.0, 0.66, 1.0]]},
        {"caption": "Stage 3.a, CoT-Valve++: several LoRA deltas are trained on datasets with different length ratios, and a chosen coefficient moves the model along the delta, so one dial trades reasoning length for accuracy.", "focus": [[0.66, 0.0, 1.0, 0.5]]},
        {"caption": "Stage 3.b, CoT-Valve+P: instead of many deltas, a projection direction is learned so the same interpolation between the short and long models controls the reasoning length with a single trained update.", "focus": [[0.66, 0.5, 1.0, 1.0]]},
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")