import json

P = "data/papers/ml/deepmath103k-iclr2026.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/deepmath103k-iclr2026/fig7.png",
    "source": "Figure 7 of the paper",
    "steps": [
        {"caption": "The DeepMath-103K data curation pipeline, drawn as a flow: each band's width is the number of questions surviving that stage, from 2,869K raw questions down to the final verifiable and unverifiable pools."},
        {"caption": "Three sources feed the raw pool: MMIQC with about 1,202K questions, WebInstSub with about 1,612K, and NuminaMath-CoT with about 55K, merging into the 2,869K raw pool.", "focus": [[0.0, 0.10, 0.38, 0.90]]},
        {"caption": "Data decontamination removes leaked problems, shrinking the raw pool to the 2,670K decontaminated pool while 199K questions are filtered out at this stage.", "focus": [[0.38, 0.30, 0.70, 0.95]]},
        {"caption": "Difficulty filtering keeps only problems rated at level 5 or above, yielding the 1,090K high-difficulty pool and discarding another large filtered band.", "focus": [[0.52, 0.10, 0.80, 0.72]]},
        {"caption": "The high-difficulty pool splits into the 95K verifiable pool with machine-checkable answers, used for reinforcement learning, and the 995K unverifiable filtered pool kept for other training uses.", "focus": [[0.78, 0.05, 1.0, 0.45]]},
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")