import json
P = "data/papers/vision/arcface-cvpr2018.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/arcface-cvpr2018/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {
            "caption": "Overview: training a face recognition model with the ArcFace loss. The embedding feature is compared against learned class sub-centers in angle space, then a margin is added and the usual softmax cross-entropy is applied."
        },
        {
            "caption": "Input: a 512-dimensional normalized embedding feature for the face, and a stack of normalized sub-center weight vectors, one set per class (multiple sub-centers per identity).",
            "focus": [[0.02, 0.08, 0.32, 0.85]]
        },
        {
            "caption": "Cosine similarities between the embedding and every sub-center are computed (the colored columns), then max-pooled across sub-centers of each identity to get one class-wise cosine similarity per class.",
            "focus": [[0.27, 0.08, 0.44, 0.82]]
        },
        {
            "caption": "The core idea: the additive angular margin. The angle between the embedding and the target class direction is enlarged by a fixed margin before the cosine is taken, pushing hard samples further toward their own class center.",
            "focus": [[0.44, 0.05, 0.63, 0.80]]
        },
        {
            "caption": "The margin-adjusted cosine is scaled and passed through softmax to produce class probabilities.",
            "focus": [[0.62, 0.08, 0.80, 0.75]]
        },
        {
            "caption": "Finally, cross-entropy loss against the one-hot ground-truth vector trains the network, learning highly discriminative angular embeddings.",
            "focus": [[0.78, 0.05, 1.0, 0.75]]
        }
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")