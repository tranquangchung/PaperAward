import re, sys
txt = open('/data/tranquangchung/workspace/My_App/PaperAward/.cache/video-swin-2106.13230.txt').read()
pats = sys.argv[1:]
for p in pats:
    m = re.search(p, txt)
    if not m:
        print('MISS %r' % p)
        continue
    s = max(0, m.start()-70); e = min(len(txt), m.end()+90)
    snip = ' '.join(txt[s:e].split())
    print('HIT  %r => %s' % (p, snip))