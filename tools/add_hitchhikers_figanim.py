import json

P = "data/papers/nlp/hitchhikers-guide-acl2018.json"
d = json.load(open(P))
assert d.get("figure_anim") is None, "figure_anim already set"

fa = {
    "figure": "assets/figs/hitchhikers-guide-acl2018/fig1.png",
    "source": "Decision tree for statistical significance test selection.",
    "steps": [
        {
            "caption": "Dror et al.'s decision tree for picking a statistical significance test in NLP. Start at the top and follow two yes/no questions down to one of three recommended testing strategies - replacing the ad-hoc choices common in the papers the guide audits.",
            "focus": None,
        },
        {
            "caption": "The root question: does the test statistic come from a known distribution? If yes, go left and use a parametric test. If no, go right to the second question.",
            "focus": [0.15, 0.0, 0.65, 0.31],
        },
        {
            "caption": "Yes-branch lands on 'Use a parametric test'. No-branch leads to the second decision: is the data size small? Small samples cannot be trusted to asymptotic assumptions, so they take a different route than large samples.",
            "focus": [0.0, 0.33, 0.80, 0.60],
        },
        {
            "caption": "The two leaves under the sample-size question: with small data, use a bootstrap or randomization test; with enough data and no known distribution, a sampling-free non-parametric test suffices. Every NLP significance test in the guide is routed to one of these three outcomes.",
            "focus": [0.20, 0.58, 1.0, 0.86],
        },
    ],
}

d["figure_anim"] = fa
with open(P, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")