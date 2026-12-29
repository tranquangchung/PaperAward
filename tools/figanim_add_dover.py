import json

p = "data/papers/vision/dover-iccv2023.json"
d = json.load(open(p))

d["figure_anim"] = {
    "figure": "assets/figs/dover-iccv2023/fig5_architecture.png",
    "source": "Figure 5 of the paper",
    "steps": [
        {
            "caption": "DOVER (Disentangled Objective Video quality EvAluatoR): one video is decomposed into two views and scored by two separate branches - an aesthetic branch and a technical branch - whose opinions are fused into an overall quality score.",
        },
        {
            "caption": "(a) View Decomposition: the original video is split into an aesthetic view (sparse full frames, keeping composition and semantics) and a technical view (spatiotemporally downsampled continuous frames arranged as grid mini-patches, keeping distortion details).",
            "focus": [[0.0, 0.28, 0.62, 0.60]],
        },
        {
            "caption": "(b) Aesthetic Branch: the aesthetic view focuses on aesthetic information and is fed to the aesthetic model M_A, which predicts Q_pred,A - the aesthetic opinion (MOS_A).",
            "focus": [[0.0, 0.0, 1.0, 0.31]],
        },
        {
            "caption": "Cross-scale Regularization inside the aesthetic branch: the same frames at two scales (S_A and its downsampled version S_A-dash) pass through the backbone of M_A, and their features F_A and F_A-dash are pulled together by cosine similarity - making the aesthetic score robust to resolution.",
            "focus": [[0.07, 0.0, 0.72, 0.28]],
        },
        {
            "caption": "(c) Technical Branch: the grid mini-patches focus on technical information and are fed to the technical model M_T, which predicts Q_pred,T - the technical opinion (MOS_T).",
            "focus": [[0.0, 0.54, 1.0, 0.90]],
        },
        {
            "caption": "Fusion: the aesthetic and technical predictions are combined into the Overall Opinion (MOS). The asterisks mark the extra per-view supervision used for DOVER++ on DIVIDE-3k only.",
            "focus": [[0.55, 0.10, 1.0, 0.68]],
        },
    ],
}

with open(p, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")