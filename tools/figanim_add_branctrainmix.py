import json
P = "data/papers/ml/branch-train-mix-colm2024.json"
d = json.load(open(P))
d["figure_anim"] = {"figure": "assets/figs/branch-train-mix-colm2024/btx-overview.png", "source": "Figure 1 of the paper", "steps": [
    {"caption": "Branch-Train-MiX (BTX) in three steps: branch a pretrained seed LLM into multiple copies, train each copy separately on its own data domain, then mix the copies into a single Mixture-of-Experts model and finetune it."},
    {"caption": "Branch: starting from one seed LLM, several copies of the model are made, each paired with a different data domain (here Data 1, Data 2, ... Data N).", "focus": [[0.05, 0.05, 0.42, 0.95]]},
    {"caption": "Train: each copy becomes an expert LLM trained independently on its corresponding data — Wiki, math, code, or general — with no interference between the branches.", "focus": [[0.30, 0.05, 0.60, 0.80]]},
    {"caption": "Mix: the trained experts are merged by replacing the feed-forward layers of a shared backbone with an MoE feed-forward layer holding all expert copies (FF 1 to FF N).", "focus": [[0.62, 0.05, 1.0, 0.98]]},
    {"caption": "Inside the mixed model, a router sends each token to one of the expert feed-forward blocks, and the merged model is finetuned to align routing with the experts' strengths.", "focus": [[0.64, 0.10, 0.88, 0.70]]}
]}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")