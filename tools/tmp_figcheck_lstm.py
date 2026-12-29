import json, os, re, sys

PAPER = 'data/papers/ml/alphatensor-nature2022.json'
TXT = '.cache/tmp_at_pmc.txt'

def norm(s):
    s = s.replace('ﬁ', 'fi').replace('ﬂ', 'fl').replace('ﬀ', 'ff').replace('ﬃ', 'ffi').replace('ﬄ', 'ffl')
    s = s.replace('\x00', '')
    s = re.sub(r'\s+', ' ', s)
    return s.strip()

paper = json.load(open(PAPER))
raw = open(TXT, encoding='utf-8', errors='replace').read()
txt = norm(raw)

for f in paper['paper_figures']:
    label = f['label']  # e.g. "Figure 1"
    cap = f['caption']
    # strip "Figure N:" prefix
    body = re.sub(r'^Figure\s*\d+\s*:\s*', '', norm(cap))
    exists = os.path.exists(f['file'])
    head = body[:60]
    tail = body[-60:]
    h_ok = head in txt
    t_ok = tail in txt
    print(f'{label}: file={exists} head={"OK" if h_ok else "MISS"} tail={"OK" if t_ok else "MISS"}')
    if not h_ok:
        print('  HEAD-MISS:', head)
    if not t_ok:
        print('  TAIL-MISS:', tail)