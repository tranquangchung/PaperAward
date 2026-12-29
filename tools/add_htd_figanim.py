import json

p = "data/papers/ml/htd-neurips2015.json"
with open(p) as f:
    d = json.load(f)
assert d.get("figure_anim") is None

fa = {
    "figure": "assets/figs/htd-neurips2015/htd-neurips2015-fig1.png",
    "source": "Only a small fraction of real-world ML systems is composed of the ML code, as shown by the small black box in the middle. The required surrounding infrastructure is vast and complex.",
    "steps": [
        {
            "caption": "Scannell et al.'s picture of a real ML system in production. The actual model code is the tiny black box near the center, while everything else - data collection, feature extraction, configuration, serving, monitoring, and management tools - is supporting infrastructure that dwarfs it. The paper's thesis is that this surrounding mass is where hidden technical debt accumulates.",
            "focus": None,
        },
        {
            "caption": "The center of the system: the small black 'ML Code' box sits among Data Verification, Machine Resource Management, Analysis Tools, and Process Management Tools. The research artifact - training the model - is only one small component; keeping the model trustworthy requires verification and management machinery around it.",
            "focus": [0.33, 0.18, 0.66, 1.0],
        },
        {
            "caption": "The upstream side: Configuration, Data Collection, and Feature Extraction. The paper's first hidden debt, 'glue code', lives here - fragile pipelines that link data sources to feature pipelines, plus 'hidden technical debt' from undocumented interactions between components and data dependencies (changing one pipeline can silently break another).",
            "focus": [0.0, 0.22, 0.45, 1.0],
        },
        {
            "caption": "The downstream side: the tall Serving Infrastructure box and Monitoring. Deploying a trained model into a latency- and scale-constrained environment, then watching it for 'drift' - degraded behavior when the world changes - is most of the ongoing engineering effort, and none of it is ML research.",
            "focus": [0.64, 0.1, 1.0, 1.0],
        },
    ],
}

d["figure_anim"] = fa
with open(p, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")