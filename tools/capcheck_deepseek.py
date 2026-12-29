import json, re, unicodedata
t = open('.cache/2401.02954.txt', encoding='utf-8', errors='ignore').read()
def n(s):
    s = unicodedata.normalize('NFKC', s.replace('\x00',' '))
    return re.sub(r'\s+', ' ', s).strip()
nt = n(t)
d = json.load(open('data/papers/ml/deepseek-llm-arxiv2024.json'))
for f in d['paper_figures']:
    c = n(f['caption'])
    print('OK ' if c in nt else 'MISS', f['label'], f['file'].split('/')[-1])
    if c not in nt:
        lo, hi = 0, len(c)
        while lo < hi:
            mid = (lo + hi + 1) // 2
            if c[:mid] in nt: lo = mid
            else: hi = mid - 1
        print('  prefix present:', repr(c[max(0,lo-60):lo]))
        print('  at divergence:', repr(c[lo:lo+80]))