import json, os, re, sys

paper = json.load(open('data/papers/vision/dualprompt-eccv2022.json'))

def norm(s):
    s = s.replace('ﬁ', 'fi').replace('ﬂ', 'fl').replace('ﬀ', 'ff')
    return re.sub(r'\s+', ' ', s).strip()

txt = norm(open('.cache/2204.04799.txt', 'rb').read().decode('utf-8', 'replace'))

for i, f in enumerate(paper['paper_figures']):
    cap = norm(f['caption'])
    # strip leading "Fig. N:" prefix, keep rest
    body = re.sub(r'^Fig\. \d+:\s*', '', cap)
    head, tail = body[:60], body[-60:]
    ok_h, ok_t = head in txt, tail in txt
    exists = os.path.exists(f['file'])
    print(i, f['file'], 'exists' if exists else 'MISSING', 'head' if ok_h else 'HEAD-MISS', 'tail' if ok_t else 'TAIL-MISS')
    if not (ok_h and ok_t):
        print('   H:', head)
        print('   T:', tail)