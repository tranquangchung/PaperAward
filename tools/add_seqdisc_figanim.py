import json

P = "data/papers/speech/seqdisc-dnn-interspeech2013.json"
d = json.load(open(P))
assert d.get("figure_anim") is None, "figure_anim already set"

d["figure_anim"] = {
    "figure": "assets/figs/seqdisc-dnn-interspeech2013/fig3.png",
    "source": "Figure 3: Hub5 '00: DNNs trained on 110h set, various criteria.",
    "steps": [
        {
            "caption": "The full plot: word error rate (WER%) on Hub00 Switchboard for four DNN training criteria — BMMI FR, sMBR, MPE, and MMI FR — tracked over 8 iterations of lattice-based retraining. All curves start together and separate as training proceeds.",
            "focus": None,
        },
        {
            "caption": "The four competing criteria, all using frame rejection (FR except sMBR and MPE): BMMI FR (green), sMBR (red), MPE (magenta), and the paper's proposed MMI FR (blue).",
            "focus": [[0.66, 0.04, 1.0, 0.40]],
        },
        {
            "caption": "Start of training: at iteration 0 the models are identical, so all four curves begin at the same point, WER ≈ 23.4%.",
            "focus": [[0.0, 0.0, 0.32, 0.45]],
        },
        {
            "caption": "The first iterations do the heavy lifting: between iteration 0 and 2 every criterion drops by almost a point, with the discriminative methods (MMI FR, sMBR) falling fastest.",
            "focus": [[0.03, 0.02, 0.42, 0.75]],
        },
        {
            "caption": "Iterations 3–8 are the steady state: all curves flatten around 22.2–22.5%, with MMI FR and BMMI FR ending lowest (≈ 22.25%) and sMBR / MPE plateauing slightly higher.",
            "focus": [[0.55, 0.25, 1.0, 0.95]],
        },
    ],
}

with open(P, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")