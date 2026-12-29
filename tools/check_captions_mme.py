import json, re, unicodedata, difflib, sys

def sq(s):
    s = unicodedata.normalize('NFKC', s)
    return re.sub(r'\s+', '', s)

paper = sys.argv[1]
txt = sys.argv[2]
d = json.load(open(paper))
src = sq(open(txt, encoding='utf-8').read())
for fig in d.get('paper_figures', []):
    cap = sq(fig.get('caption', ''))
    if not cap:
        print('EMPTY CAPTION', fig.get('id')); continue
    i = src.find(cap[:40])
    if i < 0:
        # try shorter prefix
        found = False
        for k in (30, 25, 20, 15):
            i = src.find(cap[:k])
            if i >= 0:
                found = True
                break
        if not found:
            print('NOT-FOUND:', fig.get('id'), cap[:50]); continue
    j = src.find('Figure', i + 5)
    if j < 0: j = i + 400
    seg = src[i:j] if j > i else src[i:i+400]
    r = difflib.SequenceMatcher(None, cap, seg).ratio()
    # also check full caption contained anywhere
    contained = cap in src
    print(fig.get('id'), 'ratio=%.3f' % r, 'contained=', contained, 'caplen=%d' % len(cap))