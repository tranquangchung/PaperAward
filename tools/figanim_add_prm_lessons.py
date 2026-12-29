import json

P = "data/papers/nlp/prm-lessons-arxiv2025.json"
with open(P) as f:
    d = json.load(f)

d["figure_anim"] = {
    "figure": "assets/figs/prm-lessons-arxiv2025/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {
            "caption": "Two metrics, three data strategies. Blue bars read on the left axis (Best-of-8 mean accuracy %); orange bars read on the right axis (ProcessBench mean F1 %). The question: which way of labeling PRM training data buys real step-level verification skill?"
        },
        {
            "caption": "Monte-Carlo estimation on 860k completions — the classic recipe — lands at 65.9 Best-of-8 but only 40.1 ProcessBench F1. Lots of data, weak step-error detection.",
            "focus": [[0.10, 0.18, 0.40, 1.0]]
        },
        {
            "caption": "LM-as-a-judge labels on the same 860k scale do not help either: 65.3 Best-of-8 with 46.5 ProcessBench. Swapping the labeler for a strong LLM moves ProcessBench up but Best-of-8 down.",
            "focus": [[0.36, 0.18, 0.65, 1.0]]
        },
        {
            "caption": "Consensus filtering uses only 350k samples — far less than either baseline — yet reaches 65.7 Best-of-8 and 46.3 ProcessBench. Agreement-based filtering matches the big-data recipes at less than half the data, and the paper shows its gains keep growing where more MC data stalls.",
            "focus": [[0.62, 0.18, 0.98, 1.0]]
        },
        {
            "caption": "The takeaway lives in the gap between the axes: none of the three strategies moves Best-of-8 much (65.3-65.9), but ProcessBench F1 swings from 40.1 to 46.5. Verifier quality, measured by step errors, is what consensus filtering actually improves.",
            "focus": [[0.28, 0.0, 0.72, 0.20]]
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")