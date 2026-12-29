import json, re
J = 'data/papers/ml/dreamerv2-iclr2021.json'
T = '.cache/2010.02193.txt'
def fold(s):
    for a, b in [('ﬂ','fl'),('ﬁ','fi'),('ﬀ','ff'),('ﬃ','ffi'),('ﬄ','ffl'),
                 ('“','"'),('”','"'),('‘',"'"),('’',"'")]:
        s = s.replace(a, b)
    return re.sub(r'\s+', ' ', s).lower()
txt = open(T, 'rb').read().decode('utf-8', 'ignore')
flat = fold(txt)
d = json.load(open(J))
for f in d['paper_figures']:
    cap = fold(f['caption'])
    cap = re.sub(r'^figure \d+:\s*', '', cap)
    cap = re.sub(r'^\([a-z]\)\s*', '', cap)
    letters = re.sub(r'[^a-z]', '', cap)
    flatl = re.sub(r'[^a-z]', '', flat)
    print(f['label'], 'FULL' if letters and letters in flatl else ('EMPTY' if not letters else 'MISS'))
# numeric token check
d = json.load(open(J))
nums = set()
def walk(x, path=''):
    if isinstance(x, dict):
        for k, v in x.items():
            if 'url' in k or 'arxiv' in k or 'file' in k or k == 'id':
                continue
            walk(v, path + '/' + k)
    elif isinstance(x, list):
        for i, v in enumerate(x):
            walk(v, path)
    elif isinstance(x, str):
        for m in re.findall(r'\d+(?:[.,]\d+)?', x):
            if len(m) >= 2:
                nums.add(m)
walk(d)
flatn = set(re.findall(r'\d+(?:[.,]\d+)?', txt))
miss = sorted(n for n in nums if n not in flatn)
print('NUM MISS:', miss[:40])