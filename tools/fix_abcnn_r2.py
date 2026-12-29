#!/usr/bin/env python3
"""Round-2 review fixes for abcnn-tacl2015 (14 items)."""
import json

P = 'data/papers/nlp/abcnn-tacl2015.json'
d = json.load(open(P))

def rep(container, key, old, new, tag):
    s = container[key]
    assert isinstance(s, str), f'{tag}: not a str'
    n = s.count(old)
    assert n == 1, f'{tag}: {n} occurrences'
    container[key] = s.replace(old, new)
    return tag

m = d['method']
n = 0
def mrep(old, new, tag):
    global n
    assert isinstance(m, str)
    c = m.count(old)
    assert c == 1, f'{tag}: {c} occurrences'
    d['method'] = m.replace(old, new, 1)
    globals()['m'] = d['method']
    n += 1
    print('ok', tag)

# Fix 1: method para 1 — TE uses both similarities, not cosine or PI
mrep("their sentence vectors are compared by cosine similarity (AS, TE) or by $1/(1 + |x - y|)$ (PI), and the scores train a final classifier.",
     "their sentence vectors are compared by cosine similarity (AS), by Euclidean distance mapped through $1/(1 + |x - y|)$ (PI), or by both (TE), and the scores train a final classifier.",
     'fix1')

# Fix 2: method para 9 — blocks train layerwise; linear SVM/LR then trains directly on k scores
mrep("Stacking $k$ blocks yields $k$ similarity scores, fed to a logistic regression/SVM trained layerwise (train block 2, freeze, add block 3, ...).",
     "Stacking $k$ blocks yields $k$ similarity scores; the blocks themselves train layerwise (train block 2, freeze it, add block 3, ...), and a linear SVM or logistic regression with default parameters is then trained directly on the $k$ scores.",
     'fix2')

# Fix 3: method para 11 — AS=cosine, PI=1/(1+|x-y|), TE=both
mrep("a pair now carries $k$ similarity scores — cosine similarity of the two sentence vectors for AS and TE, or $1/(1 + |x - y|)$ for PI, which the authors found beats cosine on paraphrase data.",
     "a pair now carries $k$ similarity scores — cosine similarity of the two sentence vectors for AS, $1/(1 + |x - y|)$ for PI (which the authors found beats cosine on paraphrase data), or both for TE.",
     'fix3')

# Fix 4: method para 11 — WikiQA features = k per-block cosines + four extras (not "per-block cosine" among four)
mrep("WikiQA adds four features (per-block cosine, word count, weighted word count, sentence lengths);",
     "The $k$ per-block cosines join four extra features for WikiQA (sentence lengths of both sentences, word count, IDF-weighted word count);",
     'fix4')

# Fix 5: method para 11 — soften "one configuration" (configs differ per task)
mrep("— one configuration serves all three sentence-pair tasks",
     "— similar configurations serve all three sentence-pair tasks",
     'fix5')

# Fix 6: results_tables[0] caption tail — k-scores-only still beats previous SOTA
rep(d['results_tables'][0], 'caption',
    "ABCNN-3 wins overall — even with no extra features beyond the k similarity scores.",
    "ABCNN-3 wins overall; with only the k similarity scores it still beats the previous SOTA (0.660/0.677 MAP).",
    'fix6')

# Fix 7: SICK significance test name (paper: test of equal proportions, not t-test)
rep(d, 'experiments',
    "significant at p < .05 against Lai & Hockenmaier (t-test)",
    "significant at p < .05 against Lai & Hockenmaier (test of equal proportions)",
    'fix7')

# Fix 9: takeaways[2] evidence — the +0.3 n.s. refers to ABCNN vs SOTA
rep(d['results_takeaways'][2], 'evidence',
    "while attention adds +0.3 (n.s.).",
    "while ABCNN's edge over the SOTA is +0.3 (n.s.).",
    'fix9')

# Fix 10: takeaways[0] evidence — 1.8–3.3 MAP (0.6921 − 0.6629 = 2.92; BCNN 0.6629 vs ABCNN-3 two-conv 0.6921 on WikiQA... top gain 3.3 vs 0.6520 CNN-Cnt? per cache)
rep(d['results_takeaways'][0], 'evidence',
    "1.8–2.9 MAP points",
    "1.8–3.3 MAP points",
    'fix10')

# Fix 11: MSRP tail — drop speculative "(limited training data)" (paper gives no explanation)
rep(d, 'experiments',
    "brings no consistent gain (limited training data), so deeper architectures were not tested.",
    "brings no consistent gain, so deeper architectures were not tested.",
    'fix11')

# Fix 12: Figure-4 wording — name the sentences as in the example pair
rep(d, 'experiments',
    "the pronoun 'it' (and 'on it') in sentence 1 lights up against 'building' in sentence 0",
    "the pronoun 'it' (and 'on it') in the walking sentence lights up against 'building' in the colorful-building sentence",
    'fix12')

# Fix 13: pseudocode caption — similarity mapping per variant
rep(d['pseudocode'], 'caption',
    "cosine (AS/TE) or 1/(1+|x−y|) (PI)",
    "cosine (AS), 1/(1+|x−y|) (PI), or both (TE)",
    'fix13')

# Fix 14: pseudocode pooling — output keeps s columns (stackable), so range(s)
rep(d['pseudocode'], 'code',
    "for j in range(s - w + 1)]",
    "for j in range(s)]",
    'fix14')

# Fix 16: discussion question 6 — paper offers no explanation; hypothesis is ours
rep(d['discussion_questions'], 6,
    "Why do the authors see no consistent gain from two convolution-pooling blocks over one? Is the explanation (limited training data) testable — what experiment would settle it?",
    "Why do the authors see no consistent gain from two convolution-pooling blocks over one? They offer no explanation — one hypothesis is limited training data. Is that testable, and what experiment would settle it?",
    'fix16')

with open(P, 'w') as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write('\n')

json.load(open(P))
print('done, fixes written')