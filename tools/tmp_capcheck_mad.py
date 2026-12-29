import json, re, sys, unicodedata

paper_path, src_path = sys.argv[1], sys.argv[2]
d = json.load(open(paper_path))
raw = open(src_path, encoding='utf-8', errors='replace').read()
raw = raw.replace('-\n', '')  # dehyphenate first

def norm(s):
    s = unicodedata.normalize('NFKC', s)
    s = s.replace('ﬁ', 'fi').replace('ﬂ', 'fl')
    for a, b in [('‘', "'"), ('’', "'"), ('“', '"'), ('”', '"'),
                 ('–', '-'), ('—', '-'), (' ', ' '), ('∗', '*')]:
        s = s.replace(a, b)
    return re.sub(r'\s+', ' ', s).strip()

src_n = norm(raw)
src_a = re.sub(r'[-_$]', '', src_n)

fails = 0
for i, f in enumerate(d.get('paper_figures', [])):
    cap = f.get('caption', '')
    cap = re.sub(r'^(Figure|Table)\s*\d+[.:]?\s*', '', cap)
    n = norm(cap)
    ok1 = n in src_n
    ok2 = re.sub(r'[-_$]', '', n) in src_a
    status = 'OK ' if (ok1 or ok2) else 'FAIL'
    if not (ok1 or ok2):
        fails += 1
    print(status, i, cap[:70])
    if not ok1 and not ok2:
        print('   our norm :', n[:120])
print('caption fails:', fails)