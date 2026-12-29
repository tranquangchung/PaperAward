import json

P = "data/papers/nlp/ifd-naacl2024.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/ifd-naacl2024/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "The instruction-following data selection pipeline in three stages: fine-tuning a brief-experience model, scoring data with that experienced model, then retraining with the highest-scoring subset."},
        {"caption": "Stage 1: a small sample of instruction data is used to fine-tune the raw model, producing a pre-experienced model that has seen the data distribution.", "focus": [[0.0, 0.0, 0.52, 0.45]]},
        {"caption": "Stage 2: the experienced model is then evaluated against the instruction data; its perplexity-based scores measure how much each sample benefits from the experience.", "focus": [[0.52, 0.0, 1.0, 0.48]]},
        {"caption": "Stage 3: guided by those scores, the top samples (the green Cherry subset) are used to fine-tune the model again, yielding the final green model.", "focus": [[0.0, 0.45, 1.0, 0.78]]},
        {"caption": "The orange baseline shows the conventional route: fine-tuning directly on the full instruction data without any selection, used as the comparison point for the cherry-picked subset.", "focus": [[0.25, 0.75, 1.0, 0.98]]},
        {"caption": "The legend distinguishes the raw model, the pre-experienced model, the final cherry-trained model, and the baseline model, mirroring their colors throughout the diagram.", "focus": [[0.0, 0.48, 0.3, 0.98]]},
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")