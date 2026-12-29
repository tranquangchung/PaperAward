import json

P = "data/papers/nlp/mmlu-naacl2025.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/mmlu-naacl2025/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {"caption": "MMLU annotators audit every instance through a two-stage decision tree: first they judge the question, then they verify the ground truth."},
        {"caption": "Question Assessment: an annotator first checks whether the question is well-presented, and if so whether the multiple-choice options are well-presented. A failure at either step labels the instance with a clarity error.",
         "focus": [[0.05, 0.02, 0.55, 0.33]]},
        {"caption": "Ground Truth Verification begins by asking how many of the listed options are actually correct: none, one, or several.",
         "focus": [[0.42, 0.38, 0.73, 0.57]]},
        {"caption": "When exactly one option is correct, the annotator checks whether it matches the answer the benchmark records as ground truth.",
         "focus": [[0.65, 0.55, 0.97, 0.72]]},
        {"caption": "Failures land in one of five error categories: bad question clarity, bad options clarity, no correct answer, multiple correct answers, or wrong ground truth.",
         "focus": [[0.02, 0.82, 0.85, 0.98]]},
        {"caption": "An instance that passes every check is labeled OK and counted toward MMLU's clean subset.",
         "focus": [[0.79, 0.82, 0.97, 0.98]]},
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")