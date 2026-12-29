import json, re, sys

LIG = str.maketrans({'ﬁ': 'fi', 'ﬂ': 'fl', 'ﬀ': 'ff', 'ﬃ': 'ffi', 'ﬄ': 'ffl'})

def norm(s):
    s = s.translate(LIG)
    return re.sub(r'\s+', ' ', s).strip()

j = json.load(open(sys.argv[1], encoding='utf-8'))
cache = norm(open(sys.argv[2], encoding='utf-8', errors='ignore').read())

for fig in j.get('paper_figures', []):
    cap = norm(fig['caption'])
    if cap in cache:
        print(fig['label'], 'MATCH')
        continue
    # find longest prefix that matches, to locate divergence
    lo, hi = 0, len(cap)
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if cap[:mid] in cache:
            lo = mid
        else:
            hi = mid - 1
    i = cache.find(cap[:lo])
    print(fig['label'], 'MISMATCH after', lo, 'chars')
    print('  JSON  :', repr(cap[max(0, lo-30):lo+40]))
    print('  CACHE :', repr(cache[i+lo-30:i+lo+40]))