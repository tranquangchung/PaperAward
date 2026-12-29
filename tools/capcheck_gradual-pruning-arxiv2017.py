import json, re
J = 'data/papers/ml/gradual-pruning-arxiv2017.json'
T = '.cache/1710.01878.txt'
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

seen = set()
def walk(o):
    if isinstance(o, dict):
        for k, v in o.items():
            walk(v)
    elif isinstance(o, list):
        for v in o:
            walk(v)
    elif isinstance(o, str):
        for m in re.finditer(r'\d+(?:[.,]\d+)?', o):
            tok = m.group(0)
            if len(tok) >= 2:
                seen.add(tok)
for k in ['experiments','method','results_tables','metrics','results_takeaways','remember','self_check','limitations','impact','why_it_matters','problem','idea_in_5','tldr','one_liner','analogy','prerequisites','reading_guide','discussion_questions','glossary','keywords','toy_example','walkthrough','pseudocode']:
    pass
for key in d:
    if any(s in key.lower() for s in ('url','arxiv','file')) or key == 'id':
        continue
    walk(d[key])
for tok in sorted(seen):
    t = tok.replace(',', '.')
    core = t.lstrip('-')
    if core in flat or tok in flat:
        continue
    print('NUM MISS:', tok)