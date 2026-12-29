import json, re, unicodedata
p = json.load(open('data/papers/nlp/hime-emnlp2021.json'))
t = open('.cache/2109.00412.txt','rb').read().decode('utf-8','ignore')
def norm(s):
    s = unicodedata.normalize('NFKC', s)
    s = s.replace('ﬁ','fi').replace('ﬂ','fl').replace('ﬀ','ff')
    return re.sub(r'\s+',' ', s).lower()
n = norm(t)
for a in p['authors']:
    s = a if isinstance(a,str) else a.get('name')
    print('AUTH', s, s.split()[-1].lower() in n)
for i, f in enumerate(p.get('paper_figures',[])):
    cap = re.sub(r'^(fig\.|figure)\s*\d+[:.]\s*', '', f['caption'], flags=re.I)
    ws = cap.split()
    h = ' '.join(ws[:6]).lower() in n
    tl = ' '.join(ws[-6:]).lower() in n
    print('FIG', i, f.get('label'), 'H' if h else 'h-miss', 'T' if tl else 't-miss')
miss = 0
for i, tb in enumerate(p.get('results_tables',[])):
    for r in tb.get('rows', []):
        for cell in r:
            for c in re.findall(r'\d+(?:\.\d+)?', str(cell)):
                if c not in n and c.rstrip('0').rstrip('.') not in n:
                    miss += 1; print('MISS', i, repr(c))
print('table misses:', miss)