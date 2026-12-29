import json

P = 'data/papers/nlp/uie-acl2022.json'
raw = open(P).read()

FIXES = [
    # experiments: 62.47/33.93 are AVE-S averages, not 10-shot. True 10-shot CoNLL03: UIE-base 73.90 vs raw T5-v1.1-base 58.89.
    ("e.g. 62.47 vs 33.93 F1 on 10-shot CoNLL03",
     "e.g. 73.90 vs 58.89 F1 on 10-shot CoNLL03"),
    # metrics[1].context (AVE-S): use the AVE-S averages, matching the metric name.
    ("On 10-shot CoNLL03 UIE-base reaches 62.47 vs 33.93 for raw T5-v1.1-base.",
     "On CoNLL03 UIE-base averages 62.47 AVE-S vs 33.93 for raw T5-v1.1-base."),
    # metrics[2].context: 25.52 AVE-R on 16res belongs to raw T5-v1.1-base, not fine-tuned T5-base (36.67).
    ("On 16res sentiment, UIE-base hits 43.72 AVE-R vs 25.52 for fine-tuned T5-base.",
     "On 16res sentiment, UIE-base hits 43.72 AVE-R vs 25.52 for raw T5-v1.1-base."),
    # results_takeaways[1].evidence: true 10-shot numbers + correct attribution of 25.52.
    ("On 10-shot CoNLL03, UIE-base reaches 62.47 F1 vs 33.93 for raw T5-v1.1-base; on 16res sentiment AVE-R is 43.72 vs 25.52 for fine-tuned T5-base",
     "On 10-shot CoNLL03, UIE-base reaches 73.90 F1 vs 58.89 for raw T5-v1.1-base; on 16res sentiment AVE-R is 43.72 vs 25.52 for raw T5-v1.1-base"),
]

for old, new in FIXES:
    n = raw.count(old)
    assert n == 1, f"expected 1 occurrence, got {n}: {old[:70]!r}"
    raw = raw.replace(old, new)

json.loads(raw)
open(P, 'w').write(raw)
print(f"OK: {len(FIXES)} fixes applied")