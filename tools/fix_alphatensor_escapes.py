import json
from collections import Counter

P = 'data/papers/ml/alphatensor-nature2022.json'
bs = chr(92)
raw = open(P).read()

def census(text):
    runs = []
    i = 0
    n = len(text)
    while i < n:
        if text[i] == bs:
            j = i
            while j < n and text[j] == bs:
                j += 1
            runs.append((i, j - i))
            i = j
        else:
            i += 1
    return runs

# manual maximal-run census (no regex escaping pitfalls)
c = Counter(length for _, length in census(raw))
print('runs before:', dict(sorted(c.items())))
assert dict(c) == {1: 58, 2: 108, 4: 21}, dict(c)

# collapse every raw 4-run to raw 2-run (maximal runs guarantee no 6/8-runs)
out = raw.replace(bs * 4, bs * 2)
print('size delta:', len(raw) - len(out), '(expect 42)')

c2 = Counter(length for _, length in census(out))
print('runs after:', dict(sorted(c2.items())))
assert dict(c2) == {1: 58, 2: 129}, dict(c2)

doc = json.loads(out)
badpaths = []

def walk(o, path):
    if isinstance(o, str):
        if bs * 2 in o:
            badpaths.append(path)
    elif isinstance(o, dict):
        for k, v in o.items():
            walk(v, path + '.' + k)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            walk(v, path + '[%d]' % i)

walk(doc, '$')
assert not badpaths, badpaths
print('parsed double-backslash strings after fix: 0')

open(P, 'w').write(out)
print('written OK')