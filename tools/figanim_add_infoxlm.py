import json

P = "data/papers/nlp/infoxlm-naacl2021.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/infoxlm-naacl2021/fig1-layers.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "Cross-lingual sentence retrieval accuracy on Tatoeba as each transformer layer is added, for InfoXLM and three ablated or baseline variants."},
        {"caption": "Four curves are tracked across the 12 layers: XLM-R, InfoXLM, InfoXLM without the translation language modeling objective, and InfoXLM without cross-lingual fine-tuning.", "focus": [[0.14, 0.02, 0.52, 0.3]]},
        {"caption": "In the early layers all systems start low and climb together; by layer 4 the InfoXLM variants already reach roughly 50 percent accuracy while XLM-R lags near 40.", "focus": [[0.09, 0.1, 0.42, 0.95]]},
        {"caption": "From mid layers onward InfoXLM pulls clearly ahead of both ablations, showing that the translation language modeling and cross-lingual objectives each contribute to mid-layer alignment.", "focus": [[0.4, 0.15, 0.75, 0.7]]},
        {"caption": "All InfoXLM variants peak around layers 7 to 9 at about 67 to 83 percent averaged accuracy before gently declining.", "focus": [[0.58, 0.03, 0.95, 0.4]]},
        {"caption": "At the final layer 12 every system drops sharply, evidence that the deepest layer representation is least suited for cross-lingual retrieval and supports using intermediate layers.", "focus": [[0.85, 0.15, 1.0, 0.95]]},
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")