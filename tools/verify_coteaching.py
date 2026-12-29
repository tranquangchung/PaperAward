"""Numeric verification for coteaching-plus-icml2019.json vs .cache/1901.04215.txt"""
import json, re, sys

J = 'data/papers/ml/coteaching-plus-icml2019.json'
T = '.cache/1901.04215.txt'

d = json.load(open(J))
txt = open(T, errors='replace').read()
# ligature + quote folds, flatten
for a, b in [('ﬂ', 'fl'), ('ﬁ', 'fi'), ('ﬀ', 'ff'), ('ﬃ', 'ffi'), ('ﬄ', 'ffl'),
             ('“', '"'), ('”', '"'), ('‘', "'"), ('’', "'")]:
    txt = txt.replace(a, b)
flat = re.sub(r'\s+', ' ', txt).lower()
flatnc = flat.replace(',', '').replace('%', '')

def walk(o, path=''):
    if isinstance(o, dict):
        for k, v in o.items():
            yield from walk(v, path + '.' + k)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            yield from walk(v, path + '[%d]' % i)
    elif isinstance(o, str):
        yield path, o

tok_re = re.compile(r'\d+(?:[.,]\d+)?')
misses = []
total = 0
for path, s in walk(d):
    # skip URLs/ids (arxiv, github) where digits are ids not claims
    if 'url' in path or 'arxiv' in path or 'file' in path or 'id' == path.split('.')[-1]:
        continue
    for m in tok_re.finditer(s):
        tok = m.group(0).strip('.,')
        if len(tok) < 2:
            continue
        total += 1
        cands = {tok, tok.replace(',', ''), tok.replace('.', '')}
        if any(c in flat or c.replace(',', '') in flatnc or c in flatnc for c in cands):
            continue
        misses.append((path, m.group(0)))

print('tokens:', total, 'misses:', len(misses))
for p, t in misses:
    print('MISS', p, t)