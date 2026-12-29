import json

p = 'data/papers/nlp/hime-emnlp2021.json'
d = json.load(open(p))

# FIX-1: MOSEI significance — Acc-7 54.24 (vs 53.46 = 0.78pp) is also significant,
# not "within 0.5% of SOTA". Evidence Results.tex:22 + prose.
old1 = ('Acc-7 54.24 (vs 53.46 for Self-MM), with Acc-2 82.24/85.97 and F1 82.66/85.94 '
        'significant on the right-hand positive/negative numbers while other metrics sit '
        'within 0.5% of SOTA')
new1 = ('Acc-7 54.24 significant (vs 53.46 for Self-MM), along with Acc-2 82.24/85.97 and '
        'F1 82.66/85.94 significant on the right-hand positive/negative numbers, while the '
        'remaining metrics sit within 0.5% of SOTA')
assert d['experiments'].count(old1) == 1, 'FIX-1 anchor'
d['experiments'] = d['experiments'].replace(old1, new1)

# FIX-3: only L_BA reaches the lowest value at the best epoch (Analysis.tex:25).
old3 = 'reaching their lowest values exactly when the best epoch ends'
new3 = 'reaching relatively low levels exactly when the best epoch ends'
assert d['experiments'].count(old3) == 1, 'FIX-3 anchor'
d['experiments'] = d['experiments'].replace(old3, new3)

# FIX-2: metrics[2].context "only" is wrong — Acc-7 54.24 is also significant on MOSEI.
old2 = ('MMIM wins every MOSI metric; on MOSEI only the right-hand positive/negative '
        'numbers are significantly better than SOTA')
new2 = ('MMIM wins every MOSI metric; on MOSEI Acc-7 and the right-hand positive/negative '
        'numbers are significantly better than SOTA')
assert d['metrics'][2]['context'].count(old2) == 1, 'FIX-2 anchor'
d['metrics'][2]['context'] = d['metrics'][2]['context'].replace(old2, new2)

json.dump(d, open(p, 'w'), ensure_ascii=False, indent=2)
print('3 fixes applied')