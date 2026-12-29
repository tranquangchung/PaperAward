import json, re, sys

d = json.load(open(sys.argv[1]))
txt = open(sys.argv[2], encoding='utf-8', errors='replace').read()

def norm(s):
    s = s.replace('\u00ad', '')
    s = s.replace('\ufb01', 'fi').replace('\ufb00', 'ff').replace('\ufb02', 'fl')
    s = s.replace('\u201c', '"').replace('\u201d', '"').replace('\u2019', "'").replace('\u2018', "'")
    s = s.replace('-\n', '')  # hyphen linebreak
    s = s.replace('\n', ' ')
    s = re.sub(r'\s+', ' ', s)
    return s

nt = norm(txt)
for i, p in enumerate(d['paper_figures']):
    cap = p.get('caption', '')
    # strip leading "Fig. N." marker variants and compare core
    ncap = norm(cap)
    ok = ncap in nt
    print(i, 'OK' if ok else 'MISMATCH', '|', cap[:60].replace('\n', ' '))
    if not ok:
        # try without first 12 chars (marker)
        for start in (0, 8, 12):
            if norm(cap[start:]) in nt:
                print('   -> matches from offset', start)
                break
        else:
            print('   no suffix match; cap tail:', norm(cap)[-80:])