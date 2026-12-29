import json

P = "data/papers/nlp/llm-compression-survey-tacl2024.json"
with open(P) as f:
    d = json.load(f)

d["figure_anim"] = {
    "figure": "assets/figs/llm-compression-survey-tacl2024/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "Taxonomy of model compression for large language models: four families branch from the root — Quantization, Pruning, Knowledge Distillation, and Low-Rank Factorization — each leaf box listing representative papers."
        },
        {
            "caption": "Quantization splits into Quantization-Aware Training (LLM-QAT, BitDistiller, OneBit) and Post-Training Quantization; PTQ further divides into weight-only, weight-activation, and KV-cache quantization.",
            "focus": [[0.06, 0.0, 1.0, 0.33]]
        },
        {
            "caption": "Pruning comes in three granularities: unstructured (SparseGPT, Wanda), structured (LLM-Pruner, Shortened LLaMA), and semi-structured (E-Sparse), differing in how much hardware-friendly regularity the sparsity keeps.",
            "focus": [[0.06, 0.33, 1.0, 0.62]]
        },
        {
            "caption": "Black-box knowledge distillation needs no access to the teacher weights: it distills chain-of-thought reasoning, in-context learning ability, or instruction-following behavior from prompt–response pairs.",
            "focus": [[0.06, 0.55, 1.0, 0.85]]
        },
        {
            "caption": "White-box distillation (MiniLLM, GKD, TED) trains the student against the teacher's internal distributions, and low-rank factorization (LPLR, ASVD, LSAER) compresses weights via matrix decomposition.",
            "focus": [[0.06, 0.82, 1.0, 1.0]]
        },
        {
            "caption": "Every leaf traces back to the same root: model compression for large language models, organized by which section of the survey covers each method.",
            "focus": [[0.0, 0.0, 0.35, 1.0]]
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")