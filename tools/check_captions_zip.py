import json, re, sys

pj = '/data/tranquangchung/workspace/My_App/PaperAward/data/papers/vision/zipnerf-iccv2023.json'
pt = '/data/tranquangchung/workspace/My_App/PaperAward/.cache/zipnerf-iccv2023/paper.txt'

d = json.load(open(pj))
raw = open(pt, encoding='utf-8').read()

def squish(s):
    return re.sub(r'\s+', '', s)

sq = squish(raw)

for i, e in enumerate(d['paper_figures']):
    cap = e['caption']
    m = re.match(r'Figure (\d+):', cap)
    num = m.group(1) if m else '?'
    if squish(cap) in sq:
        print(f"[{i}] label={e['label']} paperFig={num} EXACT(squish) len={len(cap)}")
    else:
        # find longest matching prefix in squished text
        s = squish(cap)
        lo, hi = 0, len(s)
        while lo < hi:
            mid = (lo + hi + 1) // 2
            if s[:mid] in sq:
                lo = mid
            else:
                hi = mid - 1
        print(f"[{i}] label={e['label']} paperFig={num} MISMATCH at prefix {lo}/{len(s)}")
        print("   diverge near:", repr(cap[:40]))
        ctx = sq.find(s[:lo][-20:]) if lo >= 20 else -1
        if ctx >= 0:
            print("   paper has :", repr(sq[ctx:ctx+lo+60][-80:]))
            print("   json wants:", repr(s[max(0, lo-20):lo+40]))