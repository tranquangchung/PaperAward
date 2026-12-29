import json, re

d = json.load(open('data/papers/vision/enhancenet-iccv2017.json'))
txt = open('.cache/1612.07919.txt', errors='ignore').read()
def norm(s):
    s = s.replace('ﬁ', 'fi').replace('ﬂ', 'fl').replace('ﬀ', 'ff').replace('ﬃ', 'ffi')
    s = s.replace('’', "'").replace('‘', "'")
    s = re.sub(r'\s+', ' ', s).strip()
    s = re.sub(r'- (?=[A-Za-z])', '-', s)  # line-break hyphen artifacts
    return s
flat = norm(txt)

for fig in d['paper_figures']:
    cap = norm(fig['caption'])
    if cap in flat:
        print(fig['file'], 'VERBATIM')
    else:
        # binary search prefix
        lo, hi = 0, len(cap)
        while lo < hi:
            mid = (lo + hi + 1) // 2
            if cap[:mid] in flat:
                lo = mid
            else:
                hi = mid - 1
        print(fig['file'], 'MISMATCH at prefix', lo, '->', repr(cap[max(0,lo-60):lo+80]))

# walkthrough vs pseudocode
pw = d['walkthrough']
pc = d['pseudocode']
steps = re.findall(r'#\s*Step\s*(\d+)', pc)
print('walkthrough steps:', len(pw), '| pseudocode Step comments:', steps)