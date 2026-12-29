import sys, re
path = sys.argv[1]
pats = sys.argv[2:]
txt = open(path, encoding='utf-8', errors='replace').read()
for p in pats:
    hits = list(re.finditer(p, txt))
    print(('HIT ' if hits else 'MISS') + ' x%d  %s' % (len(hits), p))
    for m in hits[:3]:
        s = txt[max(0, m.start()-70):m.end()+70].replace('\n', ' ')
        print('   ...' + s + '...')