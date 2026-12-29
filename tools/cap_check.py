import json, re, sys

jp = sys.argv[1] if len(sys.argv) > 1 else 'data/papers/vision/fast3r-cvpr2025.json'
tp = sys.argv[2] if len(sys.argv) > 2 else '.cache/2501.13928.txt'
paper = open(tp, encoding='utf-8').read()
d = json.load(open(jp))

def norm(s):
    s = s.replace('‑', '-').replace('’', "'").replace('‘', "'")
    s = s.replace('“', '"').replace('”', '"').replace('—', '-').replace('–', '-')
    s = re.sub(r'\s+', ' ', s)
    return s

pn = norm(paper)
for f in d['paper_figures']:
    cap = norm(f['caption'])
    # caption in JSON starts with "Figure N." — find that prefix in paper
    m = re.match(r'Figure (\d+)\.', cap)
    if not m:
        print(f['file'], 'NO-PREFIX')
        continue
    num = m.group(1)
    # find paper caption start: "Figure N. " at line start-ish
    idx = pn.find('Figure %s. ' % num)
    # find the LAST occurrence that matches a caption (captions may repeat in text refs)
    # try all occurrences, pick one where longest prefix of cap matches
    best = -1
    for occ in re.finditer(re.escape('Figure %s. ' % num), pn):
        i = occ.start()
        # match as much as possible
        j = 0
        while j < len(cap) and i + j < len(pn) and pn[i + j] == cap[j]:
            j += 1
        if j > best[0] if isinstance(best, tuple) else j > best:
            best = (j, i)
    j, i = best
    frac = j / len(cap)
    status = 'OK' if frac == 1.0 else ('MISMATCH-at-%d/%d' % (j, len(cap)))
    print(f['file'], 'fig%s' % num, status)
    if frac < 1.0 and j < len(cap):
        print('  JSON:', cap[j:j+90])
        print('  PAPER:', pn[i+j:i+j+90])