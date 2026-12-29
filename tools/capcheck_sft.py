import json, re
d = json.load(open('data/papers/ml/sft-rl-icml2025.json'))
t = open('.cache/texts/2501.17161.txt', encoding='utf-8', errors='ignore').read()
norm = lambda s: re.sub(r'\s+', ' ', s).strip()
# de-hyphenate across extraction line breaks: "vi- sual" -> "visual"
deh = lambda s: re.sub(r'(?<=[a-zA-Z])-\s+(?=[a-zA-Z])', '', s)
T = deh(norm(t))
for f in d.get('paper_figures', []):
    lab = f.get('label', '?')
    cap = norm(f.get('caption', ''))
    # strip leading "Figure N:" for core-caption test
    core = re.sub(r'^Figure \d+:\s*', '', cap)
    ok = core in T
    print(lab, f.get('image', f.get('src', '?')), 'VERBATIM' if ok else 'NOT-VERBATIM')
    if not ok:
        print('  page cap:', cap[:160])