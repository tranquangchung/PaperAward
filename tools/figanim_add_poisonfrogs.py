"""Idempotent: add figure_anim to poisonfrogs-neurips2018.json."""
import glob
import json

P = glob.glob("data/papers/*/poisonfrogs-neurips2018.json")[0]
with open(P) as f:
    d = json.load(f)

d["figure_anim"] = {
    "figure": "assets/figs/poisonfrogs-neurips2018/fig1-overview.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "Two transfer-learning poisoning attacks. Optimized poison images (red frames) are built from one class's photos and injected while the target class (green frame) stays clean; the histogram on the right shows the poisoned model's confidence when it misclassifies."
        },
        {
            "caption": "Top attack: a clean dog model is fine-tuned with poison instances made from dog photos so that unrelated fish photos get misclassified as dogs, the classic clean-label transfer attack setup.",
            "focus": [[0.0, 0.0, 0.68, 0.48]]
        },
        {
            "caption": "Bottom attack, reversed: fish photos poison the fine-tuning of a fish model, so that dog photos are classified as fish with high confidence, even though the poison images carry no fish features at all.",
            "focus": [[0.0, 0.48, 0.68, 0.95]]
        },
        {
            "caption": "Across 1099 experiments the clean model (dark red) sits near zero misclassification confidence, while the poisoned model (dark blue) pushes the wrong class to nearly full confidence.",
            "focus": [[0.68, 0.02, 1.0, 0.5]]
        },
        {
            "caption": "The takeaway: only a handful of optimally perturbed base-class images is enough to flip target-class predictions with very high confidence."
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written", P)