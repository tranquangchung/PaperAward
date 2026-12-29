import json
P = "data/papers/ml/deepseek-v3-arxiv2024.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/deepseek-v3-arxiv2024/fig3_mtp.png",
    "source": "Figure 3 of the paper",
    "steps": [
        {"caption": "Multi-Token Prediction in DeepSeek-V3: the main model predicts the next token while extra sequential modules predict further-ahead tokens, all trained together."},
        {"caption": "The main model is a standard next-token predictor: L stacked transformer blocks followed by a shared output head, trained with cross-entropy on tokens shifted by one position.", "focus": [[0.05, 0.0, 0.34, 1.0]]},
        {"caption": "MTP Module 1 predicts two tokens ahead: it concatenates the normalized main-model hidden state with the embedding of the next token, then applies a linear projection, one more transformer block, and the shared output head.", "focus": [[0.34, 0.0, 0.63, 1.0]]},
        {"caption": "MTP Module 2 does the same one step further, predicting three tokens ahead; the pattern can continue with more modules, though only one is kept at inference.", "focus": [[0.63, 0.0, 1.0, 1.0]]},
        {"caption": "The embedding layer and output head (green, marked shared) are reused across all modules, so extra prediction heads add almost no parameters.", "focus": [[0.05, 0.32, 0.92, 0.92]]}
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")