import json

P = "data/papers/nlp/liu-naacl2025.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/liu-naacl2025/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "A taxonomy of how causality and large language models support each other. The root splits into two directions: using causal tools to improve and analyze language models, and using language models to do causal inference. Each branch ends in the papers that study it."
        },
        {
            "caption": "Top branch — causal methods for reasoning capability: model understanding, commonsense reasoning, and counterfactual reasoning. Causal graphs and interventions are used to probe and improve how models reason.",
            "focus": [[0.08, 0.0, 0.9, 0.3]]
        },
        {
            "caption": "Middle branches — causality applied to practical model concerns: fairness and bias, safety, explanation, multi-modality, and benchmarking. Each sub-box lists the representative studies behind it.",
            "focus": [[0.08, 0.28, 0.95, 0.72]]
        },
        {
            "caption": "Bottom branch — language models for causal inference: treatment effect estimation and causal relationship discovery, where LLMs act as assistants that encode domain knowledge or discover causal structure.",
            "focus": [[0.08, 0.7, 1.0, 1.0]]
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")