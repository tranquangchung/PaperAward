#!/usr/bin/env python3
"""Round-2 fixes for data/papers/nlp/multilingual-nmt-tacl2017.json (guarded)."""
import json

PATH = "data/papers/nlp/multilingual-nmt-tacl2017.json"
raw = open(PATH, encoding="utf-8").read()

fixes = [
    # 1. Delete verbatim duplicated final sentence of `method`.
    (
        "real parallel data. One practical caveat deserves emphasis: zero-shot output is useful but not yet as sharp as trained-pair output, and the embedding-distance analysis shows exactly where the model's bridge is weaker, so production systems either accept the small quality loss or incrementally fine-tune on a modest amount of real parallel data.",
        "real parallel data.",
    ),
    # 2. Method: paper says code-switched input is handled "in many cases"; add hedge.
    (
        "input translates correctly even though no such input existed",
        "input translates correctly in many cases even though no such input existed",
    ),
    # 3. Fig3 caption: U+000B control char inside "coefficient" (raw JSON escape).
    (
        "coe\\u000bicient",
        "coefficient",
    ),
    # 4. self_check Q1: replace invented "double the token alphabet's bookkeeping"
    #    reason with the paper's actual trade-off (arxiv 1611.04558, Sec. 3 tagging para).
    (
        "Tagging it would double the token alphabet's bookkeeping and block code-switched input; context identifies the source language in almost all cases, so the simpler untagged form wins.",
        "Leaving the source untagged risks ambiguity (words with the same spelling but different meaning in different source languages), but it is simpler, it lets the model handle code-switched input, and the paper finds that context provides enough language evidence to translate correctly in almost all cases.",
    ),
]

for old, new in fixes:
    n = raw.count(old)
    assert n == 1, f"expected 1 occurrence, got {n}: {old[:70]!r}"
    raw = raw.replace(old, new)

d = json.loads(raw)  # sanity: still valid JSON
assert len(d["method"].split()) >= 600, f"method too short: {len(d['method'].split())}"
open(PATH, "w", encoding="utf-8").write(raw)
print("OK, method words:", len(d["method"].split()))