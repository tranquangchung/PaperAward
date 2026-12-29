import json, re, sys

txt = open('.cache/texts/bigbench-tmlr2023.txt', encoding='utf-8').read()
d = json.load(open('data/papers/nlp/bigbench-tmlr2023.json'))

def norm(s):
    return re.sub(r'\s+', ' ', s).strip()

tn = norm(txt)
for f in d['paper_figures']:
    label = f['label'] if 'label' in f else f['caption'][:10]
    cap = norm(f['caption'])
    # find the figure caption in the paper text
    m = re.search(re.escape(cap[:60]), tn)
    if not m:
        print('NOT-FOUND-START:', f['file'], '|', cap[:80])
        continue
    # extract from match to a reasonable end, compare full length
    seg = tn[m.start():m.start() + len(cap) + 10]
    # check char-level similarity for first mismatch
    n = min(len(cap), len(seg))
    i = 0
    while i < n and cap[i] == seg[i]:
        i += 1
    if i == len(cap):
        print('OK:', f['file'])
    else:
        print('DIFF:', f['file'], 'at', i)
        print('  json:', cap[max(0,i-40):i+60])
        print('  txt :', seg[max(0,i-40):i+60])