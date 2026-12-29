import json

P = "data/papers/vision/vispruner-iccv2025.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/vispruner-iccv2025/fig4.png",
    "source": "Figure 4 of the paper",
    "steps": [
        {"caption": "VisPruner prunes visual tokens in two training-free steps, then sends the kept tokens to the language model."},
        {"caption": "The input image goes through a frozen vision encoder, producing the visual tokens $z_v$ and the [CLS] attention scores $A_v$.",
         "focus": [[0.01, 0.05, 0.14, 0.75]]},
        {"caption": "Step 1: select a small portion of important tokens with rich information, ranked by the [CLS] attention from the visual encoder.",
         "focus": [[0.19, 0.05, 0.40, 0.78]]},
        {"caption": "Step 2: for the remaining tokens, progressively drop duplicates based on similarity, ultimately retaining a diverse set $z_v^{div}$.",
         "focus": [[0.33, 0.26, 0.64, 0.78]]},
        {"caption": "The important tokens $z_v^{imp}$ and the diverse tokens are sorted and forwarded; the question is tokenized separately.",
         "focus": [[0.39, 0.13, 0.72, 0.60]]},
        {"caption": "A projector maps the kept visual tokens to $H_v$, and a tokenizer maps the question to $H_q$.",
         "focus": [[0.72, 0.20, 0.78, 0.72]]},
        {"caption": "The language model reads both sets and produces the answer, keeping performance despite a large token reduction.",
         "focus": [[0.79, 0.22, 1.0, 0.73]]},
    ],
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")