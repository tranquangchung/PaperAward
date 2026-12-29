import sys

path = "data/papers/nlp/codet5-emnlp2021.json"
raw = open(path, encoding="utf-8").read()

fixes = [
    # CodeBERT RefMed EM 9.10 -> 5.20 (row context: RefSmall EM 16.40 precedes)
    ('"16.40",\n          "9.10"', '"16.40",\n          "5.20"'),
    # PLBART refine cols: RefSmall BLEU/EM -> RefSmall EM/RefMed EM
    ('"77.02",\n          "19.21"', '"19.21",\n          "8.98"'),
    # CodeT5-small refine cols
    ('"76.23",\n          "19.06"', '"19.06",\n          "10.92"'),
    # CodeT5-base refine cols
    ('"77.43",\n          "21.61"', '"21.61",\n          "13.96"'),
    # +multi-task refine cols
    ('"78.06",\n          "22.59"', '"22.59",\n          "14.18"'),
]

for old, new in fixes:
    n = raw.count(old)
    if n != 1:
        print(f"FAIL count={n} for {old!r}")
        sys.exit(1)
    raw = raw.replace(old, new)

open(path, "w", encoding="utf-8").write(raw)
print("applied 5 table-4 fixes")