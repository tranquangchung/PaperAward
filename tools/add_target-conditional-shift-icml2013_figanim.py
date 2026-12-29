import json

PATH = "data/papers/ml/target-conditional-shift-icml2013.json"

with open(PATH, encoding="utf-8") as f:
    d = json.load(f)

assert d.get("figure_anim") is None
fig = d["paper_figures"][0]
assert fig["file"] == "assets/figs/target-conditional-shift-icml2013/fig5_simulations.png"

d["figure_anim"] = {
    "figure": fig["file"],
    "source": fig["caption"],
    "steps": [
        {
            "caption": "Figure 5 stacks four simulation blocks: (a) regression with X depending on Y nonlinearly, (b) classification under TarS, (c) classification under shape-preserving GeTarS, and (d) GeTarS when the shape of the conditional distribution changes. In every block the left panel shows the data of one replication with fitted boundaries or regression lines, and the right panel boxplots the performance of each approach over 100 random replications.",
            "focus": None,
        },
        {
            "caption": "Block (a), regression: the left panel plots training points and test points with the TarS prediction line (thick solid) tracking the true regression much better than the unweighted fit (dashed); an inset compares the theoretical weights β with their kernel-ratio estimates. On the right, the test-MSE boxplots show TarS clearly below unweighted and CovS and close to the oracle baselines.",
            "focus": [[0.010, 0.005, 0.975, 0.246]],
        },
        {
            "caption": "Block (b), classification under TarS: training data carry $P^{tr}(\\text{class }1)=0.6$ while the test data carry only $P^{te}(\\text{class }1)=0.2$, so the class balance shifts between train and test. The left panel overlays the fitted decision boundaries on the training and test points; the TarS fit reweights the training data toward the test balance, so its boundary differs from the unweighted one. The classification-error boxplots on the right put TarS near the oracle methods and well below unweighted and CovS.",
            "focus": [[0.010, 0.248, 0.975, 0.489]],
        },
        {
            "caption": "Block (c), shape-preserving GeTarS: the shift here only reweights the conditional classes ($P^{tr}(\\text{class }1)=0.6$ versus $0.3$ in test) while the conditional shape stays the same. The two curved moon-shaped clusters make the decision boundary strongly curved, and the error boxplots on the right show the shape-preserving estimator pulling the error down to near zero while unweighted and TarS do not help here.",
            "focus": [[0.010, 0.491, 0.975, 0.740]],
        },
        {
            "caption": "Block (d), GeTarS under a conditional shape change: this is the hardest setting because both the class balance ($0.6$ in train, $0.2$ in test) and the shape of the conditional distribution change. The left panel shows the curved fitted boundary separating the shifted test points; the boxplots on the right again leave the oracle baselines lowest, with TarS-family methods in between and unweighted worst.",
            "focus": [[0.010, 0.742, 0.975, 0.994]],
        },
    ],
}

with open(PATH, "w", encoding="utf-8") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")

print("written")