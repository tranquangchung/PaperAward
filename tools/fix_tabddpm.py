import json

P = "data/papers/ml/tabddpm-icml2023.json"
raw = open(P, encoding="utf-8").read()

fixes = [
    # 1. why_it_matters: paper does not claim "proves strongest"
    ("TabDDPM proves diffusion models are the strongest general-purpose generators",
     "TabDDPM shows diffusion models are strong general-purpose generators"),
    # 2. experiments: protocol 1 models are "five weak models" (Table 4 caption),
    #    with non-default max-depth/iterations (paper lines 686-700)
    ("five default-hyperparameter models and tuned CatBoost",
     "five weak scikit-learn models and tuned CatBoost"),
    # 3. experiments: paper bullet names only TVAE and CTABGAN+, "on most datasets"
    ("TabDDPM beats CTGAN, TVAE, and CTAB-GAN+ in both;",
     "TabDDPM significantly outperforms TVAE and CTAB-GAN+ on most datasets in both;"),
    # 4. Table 4 headers: 10 F1 classification datasets
    ("eight classification datasets in Tables 4 and 5",
     "ten classification datasets in Tables 4 and 5"),
    # 5. Table 5 headers: 6 R2 regression datasets
    ("eight regression datasets",
     "six regression datasets"),
]

for old, new in fixes:
    n = raw.count(old)
    assert n == 1, f"count={n} for {old!r}"
    raw = raw.replace(old, new)

json.loads(raw)
open(P, "w", encoding="utf-8").write(raw)
print("OK: 5 fixes applied")