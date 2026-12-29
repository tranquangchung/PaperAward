import json

P = "data/papers/ml/dedup-privacy-icml2022.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/dedup-privacy-icml2022/fig2_overview.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {"caption": "Overview of the analysis: a web-scraped training set, its duplicates, a trained language model, and a membership-inference attacker, all compared against each other."},
        {"caption": "Step 1: the training data. Web-scraped datasets contain many sequences that appear more than once; the colored stripes are unique sequences and the repeated stripes are the duplicates.",
         "focus": [[0.05, 0.05, 0.22, 0.55]]},
        {"caption": "Step 2: the language model is trained on this data and then sampled from to generate sequences, exactly as the paper's memorization and privacy experiments do.",
         "focus": [[0.2, 0.03, 0.48, 0.62]]},
        {"caption": "Step 3: a membership-inference attacker inspects the generations, trying to tell which sequences the model memorized from its training set.",
         "focus": [[0.47, 0.05, 0.72, 0.58]]},
        {"caption": "The attacker splits the generations into predicted positives (claimed to be in training) and predicted negatives; duplicated sequences are easier for the attacker to flag.",
         "focus": [[0.74, 0.02, 0.97, 0.62]]},
        {"caption": "The whole study then compares duplication counts against both memorization rates and detection accuracy, showing that duplicates inflate both.",
         "focus": [[0.02, 0.6, 0.92, 1.0]]}
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")