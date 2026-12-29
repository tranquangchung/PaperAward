import json, re, sys

page = json.load(open('data/papers/ml/robustness-odds-iclr2019.json'))
raw = open('.cache/1805.12152.txt', encoding='utf-8', errors='replace').read()

def norm(s):
    s = s.replace('\ufb01', 'fi').replace('\ufb02', 'fl').replace('\ufb00', 'ff')
    s = s.replace('\u2019', "'").replace('\u2018', "'").replace('\u201c', '"').replace('\u201d', '"')
    s = re.sub(r'\s+', ' ', s)
    return s.strip()

nraw = norm(raw)
for f in page['paper_figures']:
    cap = norm(f['caption'])
    # find caption start in paper
    start = cap[:60]
    idx = nraw.find(start)
    if idx < 0:
        print('MISSING START:', f['file'], '|', cap[:60])
        continue
    seg = nraw[idx:idx + len(cap) + 40]
    # page caption should be a prefix-match region; compare full
    if seg.startswith(cap):
        print('OK  ', f['file'])
    else:
        print('DIFF', f['file'])
        # locate first divergence
        for i, (a, b) in enumerate(zip(cap, seg)):
            if a != b:
                print('  page: ...', cap[max(0,i-40):i+40])
                print('  papr: ...', seg[max(0,i-40):i+40])
                break
        else:
            print('  length differs: page', len(cap), 'paper', len(seg))
            print('  page tail:', cap[-60:])
            print('  paper tail:', seg[-60:])