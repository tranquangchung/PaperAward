#!/usr/bin/env python3
"""Round-2 fixes for factscore-emnlp2023.json (r=0.99 misattribution + variant counts)."""
import json

PATH = "data/papers/nlp/factscore-emnlp2023.json"

FIXES = [
    # 1. tldr: r=0.99 is estimator-vs-estimator, NOT human agreement; abstract says <2% error
    ("matches human judges (r = 0.99) and scores",
     "matches human judges at under 2% error and scores"),
    # 2. idea_in_5: same misattribution
    ("approximates humans cheaply, at Pearson r of 0.99.",
     "approximates humans cheaply, with under a 2% error rate."),
    # 3. remember[2]: same misattribution
    ("ChatGPT + retrieved Wikipedia approximates human judges (r = 0.99).",
     "ChatGPT + retrieved Wikipedia estimates FActScore with under 2% error vs human judges."),
    # 4. method: paper has FOUR variants (No-context LM, Retrieve->LM, NP, Retrieve->LM+NP)
    ('in three variants: a No-context LM that answers "<atomic-fact> True or False?" with no evidence; '
     'Retrieve→LM, which retrieves Wikipedia passages for each fact and then labels; and Retrieve→LM+NP, '
     'an ensemble of the retrieval-based LM and a non-parametric masked-LM predictor.',
     'in four variants: a No-context LM that answers "<atomic-fact> True or False?" with no evidence; '
     'Retrieve→LM, which retrieves Wikipedia passages for each fact and then labels; a non-parametric (NP) '
     'masked-LM predictor that scores each fact from token likelihoods alone; and Retrieve→LM+NP, an ensemble '
     'of the retrieval-based LM and the NP predictor.'),
    # 5. diagram caption: "correlates with humans at r = 0.99" is the same misattribution
    ("correlates with humans at r = 0.99.",
     "tracks human labels at under 2% error."),
    # 6. experiments: source says four variants (L593/L600)
    ("five automated variants", "four automated variants"),
    # 7. discussion_questions: r=0.99 = two estimator variants agreeing, not vs humans
    ("If the estimator correlates at r = 0.99 on 13 subjects, where might it still silently fail "
     "on a new model family?",
     "If two estimator variants rank 13 subjects at r = 0.99, where might they still silently fail "
     "on a new model family?"),
]

def strings(o):
    if isinstance(o, str):
        yield o
    elif isinstance(o, dict):
        for v in o.values():
            yield from strings(v)
    elif isinstance(o, list):
        for v in o:
            yield from strings(v)

with open(PATH) as f:
    d = json.load(f)

for old, new in FIXES:
    hits = [s for s in strings(d) if old in s]
    assert len(hits) == 1, f"expected 1 hit for {old!r}, got {len(hits)}"
    target = hits[0]
    newval = target.replace(old, new, 1)
    def patch(o):
        if isinstance(o, str):
            return newval if o is target else o
        if isinstance(o, dict):
            return {k: patch(v) for k, v in o.items()}
        if isinstance(o, list):
            return [patch(v) for v in o]
        return o
    d = patch(d)

with open(PATH, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")

with open(PATH) as f:
    json.load(f)
print("OK: 7 fixes applied, JSON re-parses")