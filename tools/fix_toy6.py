#!/usr/bin/env python3
"""Surgical raw-math fixes for the 6 priority toy_example files (owner complaint)."""
import json, sys
from collections import defaultdict

PAIRS = [
    # compsum-icml2023
    ('data/papers/ml/compsum-icml2023.json',
     '1 + e^(−2) + e^(−2) ≈ 1.27', r'$1 + e^{-2} + e^{-2} \approx 1.27$', 1),
    # dnn-overparam-icml2019
    ('data/papers/ml/dnn-overparam-icml2019.json',
     'O(m omega^(2/3) L)', r'$O(m \omega^{2/3} L)$', 1),
    ('data/papers/ml/dnn-overparam-icml2019.json',
     'O(omega L^(5/2))', r'$O(\omega L^{5/2})$', 1),
    ('data/papers/ml/dnn-overparam-icml2019.json',
     'about m * omega^(2/3) * L units', r'about $m \cdot \omega^{2/3} \cdot L$ units', 1),
    ('data/papers/ml/dnn-overparam-icml2019.json',
     '1 + tilde-O(omega^(1/3) L^3)', r'$1 + \tilde{O}(\omega^{1/3} L^3)$', 2),
    ('data/papers/ml/dnn-overparam-icml2019.json',
     'tilde-O(L^3 omega^(4/3)/sqrt(m))', r'$\tilde{O}(L^3 \omega^{4/3} / \sqrt{m})$', 2),
    ('data/papers/ml/dnn-overparam-icml2019.json',
     'tilde-O(omega^(1/3) L^3)', r'$\tilde{O}(\omega^{1/3} L^3)$', 1),
    ('data/papers/ml/dnn-overparam-icml2019.json',
     'F^(1/2)', r'$F^{1/2}$', 1),
    # hml3251
    ('data/papers/ml/hml3251.json',
     '1 - 0.0125^(1/3) = 0.77', r'$1 - 0.0125^{1/3} = 0.77$', 1),
    # crcnn-acl2015
    ('data/papers/nlp/crcnn-acl2015.json',
     'log(1 + e^(2*(2.5 - 1.0))) = 3.05', r'$\log(1 + e^{2 \cdot (2.5 - 1.0)}) = 3.05$', 1),
    ('data/papers/nlp/crcnn-acl2015.json',
     'log(1 + e^(2*(0.5 + 0.2))) = 1.62', r'$\log(1 + e^{2 \cdot (0.5 + 0.2)}) = 1.62$', 1),
    ('data/papers/nlp/crcnn-acl2015.json',
     'log(1 + e^(2*(2.5 - 3.0))) = 0.31', r'$\log(1 + e^{2 \cdot (2.5 - 3.0)}) = 0.31$', 1),
    ('data/papers/nlp/crcnn-acl2015.json',
     'log(1 + e^(2*(0.5 - 1.0))) = 0.31', r'$\log(1 + e^{2 \cdot (0.5 - 1.0)}) = 0.31$', 1),
    # low-rank-multimodal-fusion-acl2018
    ('data/papers/nlp/low-rank-multimodal-fusion-acl2018.json',
     'w1^(1) = [1, -1, 1]', r'$w_1^{(1)} = [1, -1, 1]$', 1),
    ('data/papers/nlp/low-rank-multimodal-fusion-acl2018.json',
     'w1^(2) = [0.5, 0, -0.5]', r'$w_1^{(2)} = [0.5, 0, -0.5]$', 1),
    ('data/papers/nlp/low-rank-multimodal-fusion-acl2018.json',
     'w2^(1) = [1, 2, 1]', r'$w_2^{(1)} = [1, 2, 1]$', 1),
    ('data/papers/nlp/low-rank-multimodal-fusion-acl2018.json',
     'w2^(2) = [2, 0, 1]', r'$w_2^{(2)} = [2, 0, 1]$', 1),
    ('data/papers/nlp/low-rank-multimodal-fusion-acl2018.json',
     'W = sum_i (x_m) w_m^(i)', r'$W = \sum_i (x_m) w_m^{(i)}$', 1),
    ('data/papers/nlp/low-rank-multimodal-fusion-acl2018.json',
     'h = Lambda_m[sum_i w_m^(i) z_m]', r'$h = \Lambda_m[\sum_i w_m^{(i)} z_m]$', 1),
    # clip-icml2021
    ('data/papers/vision/clip-icml2021.json',
     'e^(0.4/0.07) ~ 303', r'$e^{0.4/0.07} \sim 303$', 1),
    ('data/papers/vision/clip-icml2021.json',
     'e^(0.2/0.07) ~ 17.4', r'$e^{0.2/0.07} \sim 17.4$', 1),
]

byfile = defaultdict(list)
for f, o, n, c in PAIRS:
    byfile[f].append((o, n, c))

fail = False
for f, ps in byfile.items():
    raw = open(f, encoding='utf-8').read()
    fail = False
    for o, n, c in ps:
        cnt = raw.count(o)
        if cnt:
            ro, rn = o, n.replace('\\', '\\\\')  # JSON-escape backslashes for raw insert
        else:  # file stores non-ASCII as \uXXXX escapes
            ro, rn = json.dumps(o)[1:-1], json.dumps(n)[1:-1]
            cnt = raw.count(ro)
        if cnt != c:
            print(f'MISMATCH {f}: {o[:50]!r} found {cnt} expected {c}')
            fail = True
            continue
        raw = raw.replace(ro, rn)
    if fail:
        continue
    try:
        json.loads(raw)
    except Exception as e:
        print(f'BADJSON {f}: {e}')
        fail = True
        continue
    open(f, 'w', encoding='utf-8').write(raw)
    print(f'OK {f} ({len(ps)} rules)')

sys.exit(1 if fail else 0)