import json, sys

PATH = "data/papers/nlp/tapkey-naacl2021.json"

FIXES = [
    # 1. method tail: CRF lr/dropout belong to BERT-CRF baseline (Table 3), TAPKEY's own
    #    trigger-extraction table lists weight decay 1e-5 which the JSON omitted.
    (
        "at learning rate 3e-5, CRF learning rate 1e-4, dropout 0.4, batch 8",
        "at learning rate 3e-5 and weight decay 1e-5, batch 8",
    ),
    (
        "regularizer weight 0.5.",
        "regularizer weight 0.5, with its CRF layer trained at learning rate 1e-4 "
        "and dropout 0.4 as in the BERT-CRF baseline.",
    ),
    # 2. takeaway #2 evidence: BERT-CRF (69.83/72.24) is best on Arg-ID, not BERT-QA.
    (
        "Table 5: 71.75/72.29/64.57/65.11 vs best baseline BERT-QA 61.05/64.59/56.16/59.36 in Arg-ID and Arg-Class.",
        "Table 5: 71.75/72.29/64.57/65.11 beats the best baselines: BERT-CRF 69.83/72.24 on Arg-ID and BERT-QA 56.16/59.36 on Arg-Class.",
    ),
    # 3. zero-shot table: Ontology-8 rows in paper Table 8 are the +BART-Gen variants
    #    (AI/AC scores only exist with BART-Gen decoding).
    (
        '"Ontology-8",\n          "Prototype",',
        '"Ontology-8",\n          "Prototype + BART-Gen",',
    ),
    (
        '"Ontology-8",\n          "TAPKEY (ours)",',
        '"Ontology-8",\n          "TAPKEY + BART-Gen (ours)",',
    ),
]

text = open(PATH, encoding="utf-8").read()
for i, (old, new) in enumerate(FIXES, 1):
    n = text.count(old)
    if n != 1:
        print(f"FAIL: fix {i} matched {n} times (expected 1)")
        sys.exit(1)
for old, new in FIXES:
    text = text.replace(old, new)
for i, (old, new) in enumerate(FIXES, 1):
    if text.count(new) != 1:
        print(f"FAIL: post-check fix {i}")
        sys.exit(1)
    if text.count(old) != 0:
        print(f"FAIL: old text still present after fix {i}")
        sys.exit(1)
json.loads(text)
open(PATH, "w", encoding="utf-8").write(text)
print(f"OK: {len(FIXES)} fixes applied")