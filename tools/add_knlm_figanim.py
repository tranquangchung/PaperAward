import json

path = "data/papers/nlp/knlm-estimation-acl2013.json"
with open(path) as f:
    d = json.load(f)
assert d.get("figure_anim") is None, "figure_anim already set"

fa = {
    "figure": "assets/figs/knlm-estimation-acl2013/fig2-pipeline.png",
    "source": "Data flow in the estimation pipeline. Normalization has two threads per "
              "order: summing and division. Thick arrows indicate sorting.",
    "steps": [
        {
            "caption": "The whole estimation pipeline as one vertical data flow: a corpus of "
                       "text is counted, the counts are adjusted for pruning, normalized, and "
                       "finally interpolated into the Kneser-Ney language model.",
            "focus": None,
        },
        {
            "caption": "Upstream stages: the raw corpus is scanned to collect n-gram counts "
                       "(Counting), and counts that would be discarded by the modified "
                       "discounting are fixed up before normalization (Adjusting Counts). The "
                       "thick arrows into this part of the graph indicate sorting, which groups "
                       "identical n-grams so each is processed once.",
            "focus": [[0.03, 0.0, 1.0, 0.55]],
        },
        {
            "caption": "Normalization runs as two threads per order of n-grams: Summing "
                       "accumulates the total count of each context, and Division then divides "
                       "each adjusted count by that sum to produce conditional probabilities. "
                       "The side-fed Summing box is why the paper's pipeline uses only one "
                       "network shuffle per stage instead of three.",
            "focus": [[0.03, 0.42, 1.0, 0.78]],
        },
        {
            "caption": "The final stage, Interpolation, blends the normalized higher-order "
                       "distributions with lower-order ones according to the modified "
                       "Kneser-Ney weights, yielding the final language model.",
            "focus": [[0.15, 0.62, 1.0, 1.0]],
        },
    ],
}

d["figure_anim"] = fa
with open(path, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")