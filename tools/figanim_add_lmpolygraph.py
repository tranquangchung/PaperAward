import json
P = "data/papers/nlp/lm-polygraph-tacl2025.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/lm-polygraph-tacl2025/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "A broad benchmark of confidence measured from a language model's internal states: about thirty scorers built from log-probabilities, token embeddings, entropies and distances are compared on selective question answering, with lower error (mean PRR) meaning better confidence. Each row is one scorer, and the bars show how much it makes the model overconfident."},
        {"caption": "The left panel scores every method on StableLM v2 12b. The strongest confidence signals cluster near a mean PRR of 0.4, while a few decoders and divergence-based scorers sit near zero or go negative, meaning they barely order the answers by correctness at all.", "focus": [[0.30, 0.10, 0.55, 1.0]]},
        {"caption": "The middle panel repeats the comparison on Mistral v0.2 7b. The ranking shifts: some scorers that worked on StableLM collapse on Mistral, and the conditional pointwise mutual information scorer turns strongly negative, a warning that internal-state confidence does not transfer across models.", "focus": [[0.54, 0.10, 0.74, 1.0]]},
        {"caption": "The right panel aggregates over both white-box models. The averaged view is the paper's summary table of which families of internal-state signals deserve further study, since selecting on the best single scorer still leaves substantial calibration error.", "focus": [[0.75, 0.10, 1.0, 1.0]]},
        {"caption": "At the top of each panel the best scorers share a pattern: maximum sequence probability and the sampled-agreement scorer reach mean PRR around 0.4, while lexical-similarity and diversity-based scorers (hatched bars) follow just behind them.", "focus": [[0.30, 0.13, 1.0, 0.48]]},
        {"caption": "The legend groups each scorer into a family: information-based, sample diversity, density-based, or reflective, and colors mark whether the scorer needs the model's weights (white-box) or only its sampled text (black-box). This taxonomy organizes the whole study.", "focus": [[0.84, 0.66, 1.0, 0.96]]},
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")