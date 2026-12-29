import json

P = "data/papers/speech/recognizing-every-voice-interspeech2025.json"
d = json.load(open(P))
assert d.get("figure_anim") is None, "figure_anim already set"

d["figure_anim"] = {
    "figure": "assets/figs/recognizing-every-voice-interspeech2025/fig5.png",
    "source": "Figure 3: (Left) Model's performance with and without in-domain synthetic data. (Right) Effect of number of speakers in the synthetic data on model performance.",
    "steps": [
        {
            "caption": "One question, two panels: does adding in-domain synthetic data lower WER (left), and how many unique synthetic speakers does it take (right)?",
            "focus": None,
        },
        {
            "caption": "Left panel: WER (%) for the baseline M4 versus M4 retrained with in-domain synthetic data, on the four target domains — Agriculture, Finance, Government, Health. The purple bar is lower in every domain.",
            "focus": [[0.0, 0.0, 0.63, 1.0]],
        },
        {
            "caption": "The legend separates the two systems: red bars are M4 alone, purple bars are M4 with in-domain synthetic data added.",
            "focus": [[0.14, 0.0, 0.62, 0.28]],
        },
        {
            "caption": "Zoom on Health, the largest gain: WER drops from 33.7% to 29.7% just by adding in-domain synthetic data — the biggest improvement of the four domains.",
            "focus": [[0.40, 0.05, 0.63, 1.0]],
        },
        {
            "caption": "Right panel: growing the synthetic set from 40 to 100 unique speakers keeps WER falling, 30.7% → 29.1%. Speaker diversity, not just more hours, is what helps.",
            "focus": [[0.60, 0.0, 1.0, 1.0]],
        },
    ],
}

with open(P, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")