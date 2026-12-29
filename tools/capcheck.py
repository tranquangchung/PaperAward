import json, re, sys
jp, tp = sys.argv[1], sys.argv[2]
d = json.load(open(jp))
txt = open(tp).read()
norm = lambda s: re.sub(r'\s+', '', s)
tn = norm(txt)
for fig in d['paper_figures']:
    cap = fig['caption']
    hit = norm(cap) in tn
    print(('FULL-HIT ' if hit else 'FULL-MISS'), fig['label'], fig['file'].split('/')[-1])