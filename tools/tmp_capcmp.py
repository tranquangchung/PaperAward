import json, re, sys
paper_path, json_path = sys.argv[1], sys.argv[2]
raw = open(paper_path, encoding='utf-8').read()
joined = re.sub(r'-\s*\n\s*', '', raw)
def norm(s):
    return re.sub(r'\s+', ' ', s).strip()
t1, t2 = norm(raw), norm(joined)
data = json.load(open(json_path, encoding='utf-8'))
for fig in data.get('paper_figures', []):
    cap = norm(fig.get('caption', ''))
    ok = cap in t1 or cap in t2
    print(('PASS' if ok else 'FAIL'), fig.get('label'), '|', cap[:60])