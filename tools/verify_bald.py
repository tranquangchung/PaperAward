import json, re

J = 'data/papers/ml/bald-icml2017.json'
T = '.cache/1703.02910.txt'

def fold(s):
    for a, b in [('\ufb02', 'fl'), ('\ufb01', 'fi'), ('\ufb00', 'ff'),
                 ('\ufb03', 'ffi'), ('\ufb04', 'ffl'),
                 ('\u201c', '"'), ('\u201d', '"'),
                 ('\u2018', "'"), ('\u2019', "'")]:
        s = s.replace(a, b)
    return re.sub(r'\s+', ' ', s).lower()

txt = open(T, 'rb').read().decode('utf-8', 'ignore')
flat = fold(txt)
flatnc = flat.replace(',', '').replace('%', '')

misses = []
n = 0

def walk(o, p):
    global n
    if isinstance(o, dict):
        for k, v in o.items():
            walk(v, p + '/' + str(k))
    elif isinstance(o, list):
        for i, v in enumerate(o):
            walk(v, p + f'[{i}]')
    elif isinstance(o, str):
        if any(x in p.lower() for x in ('url', 'arxiv', 'file')) or p.rsplit('/', 1)[-1] == 'id':
            return
        for m in re.findall(r'\d+(?:[.,]\d+)?', o):
            if len(m) < 2:
                continue
            n += 1
            cands = {m, m.replace(',', ''), m.replace('.', '')}
            if not any(c in flat or c.replace(',', '') in flatnc for c in cands):
                misses.append((p, m))

walk(json.load(open(J)), '')
print(f'tokens: {n} misses: {len(misses)}')
for p, m in misses:
    print(f'MISS {p} {m}')