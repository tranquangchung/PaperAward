import io

p = 'data/papers/ml/dlt-neurips2013.json'
s = io.open(p, encoding='utf-8').read()

reps = [
    ('"symbol": "x hat_i"', '"symbol": "\\\\hat{x}_i"', 2),
    ('"symbol": "lambda"', '"symbol": "\\\\lambda"', 1),
    ('"symbol": "x-til_i"', '"symbol": "\\\\tilde{x}_i"', 1),
    ('"symbol": "rho hat_j"', '"symbol": "\\\\hat{\\\\rho}_j"', 1),
    ('it tops 8 trackers on 10 sequences', 'it beats 7 state-of-the-art trackers on 10 sequences', 1),
]
for old, new, n in reps:
    c = s.count(old)
    assert c == n, (old, c)
    s = s.replace(old, new)

io.open(p, 'w', encoding='utf-8').write(s)
print('OK')