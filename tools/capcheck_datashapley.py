import json, re
J = 'data/papers/ml/datashapley-icml2019.json'
T = '.cache/1904.02868.txt'
def fold(s):
    for a, b in [('\ufb02','fl'),('\ufb01','fi'),('\ufb00','ff'),('\ufb03','ffi'),('\ufb04','ffl'),
                 ('\u201c','"'),('\u201d','"'),('\u2018',"'"),('\u2019',"'")]:
        s = s.replace(a, b)
    return re.sub(r'\s+', ' ', s).lower()
txt = open(T, 'rb').read().decode('utf-8', 'ignore')
flat = fold(txt)
d = json.load(open(J))
for f in d['paper_figures']:
    cap = fold(f['caption'])
    cap = re.sub(r'^figure \d+:\s*', '', cap)
    cap = re.sub(r'^\([a-z]\)\s*', '', cap)
    cap = re.sub(r'^[a-z0-9 \-]{3,40}?\s+(?=(we|a set|for each|adapting|average|patient|removing|four))', '', cap)
    letters = re.sub(r'[^a-z]', '', cap)
    flatl = re.sub(r'[^a-z]', '', flat)
    print(f['label'], 'FULL' if letters and letters in flatl else ('EMPTY' if not letters else 'MISS'))