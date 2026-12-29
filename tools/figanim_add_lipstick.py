import json

P = "data/papers/nlp/lipstick-on-a-pig-naacl2019.json"
with open(P) as f:
    d = json.load(f)

d["figure_anim"] = {
    "figure": "assets/figs/lipstick-on-a-pig-naacl2019/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "Two tight clusters among the 1,000 most gender-biased words appear in both embeddings, before and after debiasing. The geometry never dissolves; the bias only moves."
        },
        {
            "caption": "Row (a), left: before debiasing, the 1,000 most biased words of the hard-debiased model split into two well-separated clusters.",
            "focus": [[0.03, 0.015, 0.48, 0.335]]
        },
        {
            "caption": "Row (a), right: after debiasing the gender-direction component shrinks, but the two clusters remain just as tight — only their position shifts.",
            "focus": [[0.515, 0.015, 0.98, 0.335]]
        },
        {
            "caption": "Row (b), left: GN-GLOVE shows the same pattern before debiasing — biased words cluster into two dense groups.",
            "focus": [[0.03, 0.495, 0.48, 0.80]]
        },
        {
            "caption": "Row (b), right: debiasing again keeps the clusters intact; the separation between the two groups survives even after the bias score drops.",
            "focus": [[0.515, 0.495, 0.98, 0.80]]
        },
        {
            "caption": "Takeaway: debiasing hides the bias rather than removing it — the word geometry still tells gender, so a classifier can recover it."
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False))
    f.write("\n")
print("written", len(d["figure_anim"]["steps"]), "steps")