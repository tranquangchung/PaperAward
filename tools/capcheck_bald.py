import json, re

J = 'data/papers/ml/bald-icml2017.json'
T = '.cache/1703.02910.txt'

def fold(s):
    for a, b in [('\ufb02', 'fl'), ('\ufb01', 'fi'), ('\ufb00', 'ff'),
                 ('\ufb03', 'ffi'), ('\ufb04', 'ffl'),
                 ('\u201c', '"'), ('\u201d', '"'),
                 ('\u2018', "'"), ('\u2019', "'")]:
        s = s.replace(a, b)
    return re.sub(r'\s+', ' ', s)

txt = fold(open(T, 'rb').read().decode('utf-8', 'ignore').lower())
flat = re.sub(r'[^a-z]', '', txt)

d = json.load(open(J))
for f in d['paper_figures']:
    cap = f.get('caption', '')
    body = re.sub(r'^Figure \d+:\s*', '', cap)
    L = re.sub(r'[^a-z]', '', body.lower())
    if not L:
        print(f['label'], 'EMPTY')
    elif L in flat:
        print(f['label'], 'FULL')
    else:
        print(f['label'], 'MISS')