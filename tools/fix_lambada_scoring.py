#!/usr/bin/env python3
"""Fix lambada-acl2016: worker conflated human-norming rule (two consecutive
subjects must match) with system scoring. Paper metric = plain exact-match
accuracy (Table 1); ppl + median rank also reported due to bottoming effect.
Two-phase: all count assertions checked against ORIGINAL text; writes nothing
on failure."""
import sys

PATH = 'data/papers/nlp/lambada-acl2016.json'

REPL = [
    # 1. method scoring sentence
    ("Scoring is strict: a system is correct only if its prediction exactly matches the target word twice in a row.",
     "Scoring is exact: a system is correct only if its prediction exactly matches the target word.", 1),
    # 2. discussion question -> grounded in paper's bottoming-effect note
    ("Why does requiring two consecutive exact matches (strict scoring) make the accuracy numbers even harsher than they look?",
     "Why does the paper also report perplexity and median rank when nearly every model bottoms out at 0% accuracy on LAMBADA?", 1),
    # 3. keywords[6] meaning
    ("Exact match requiring two consecutive tokens; no partial credit.",
     "Exact match of the target word; no partial credit.", 1),
    # 4. walkthrough[9].what
    ("Report exact-match accuracy (two consecutive matching tokens), perplexity and median rank on LAMBADA versus the control set.",
     "Report exact-match accuracy, perplexity and median rank on LAMBADA versus the control set.", 1),
    # 5. metrics[0] name + meaning
    ('"name": "Strict accuracy"', '"name": "Exact-match accuracy"', 1),
    ("Percent of targets predicted exactly, requiring two consecutive matching tokens.",
     "Percent of targets whose predicted word exactly matches the gold target; no partial credit.", 1),
    # 6. pseudocode Step 10
    ("# Step 10: strict scoring - exact match (2 tokens), ppl, median rank",
     "# Step 10: scoring - exact-match accuracy, ppl, median rank", 1),
    ("acc_strict(m, lambada)", "acc_exact(m, lambada)", 1),
    # 7. takeaway evidence: models score 0-0.1%; 7.3% is the heuristic baseline
    ("Every model scores 0-7.3% on LAMBADA - the best deep model (LSTM) ties the random-vocabulary baseline at 0%.",
     "Every model scores 0-0.1% on LAMBADA - the best deep model (LSTM) ties the random-vocabulary baseline at 0%, below even the random-capitalized heuristic (7.3%).", 1),
]

text = open(PATH, encoding='utf-8').read()

# Phase 1: verify counts against original
ok = True
for old, new, exp in REPL:
    got = text.count(old)
    if got != exp:
        print(f'FAIL count {got} != {exp}: {old[:70]!r}')
        ok = False
if not ok:
    sys.exit(1)

# Phase 2: replace
for old, new, _ in REPL:
    text = text.replace(old, new)

open(PATH, 'w', encoding='utf-8').write(text)
print(f'OK: {len(REPL)} replacements written')