import re, sys

path = sys.argv[1]
lines = open(path).read().splitlines()

def isnum(t):
    t = t.replace(',', '')
    return re.fullmatch(r'-?\d+(\.\d+)?', t) is not None and 0 <= float(t) <= 100

# collect groups of numeric runs within Table 3 region
region = lines[430:790]
groups = []
cur = []
prev_label = None
for l in region:
    t = l.strip()
    if not t:
        continue
    if isnum(t):
        cur.append(float(t))
    else:
        if len(cur) >= 8:
            groups.append((prev_label, cur))
        cur = []
        if not re.match(r'^\d+$', t) and 'λ' not in t or True:
            prev_label = t[:40]
if len(cur) >= 8:
    groups.append((prev_label, cur))

for label, vals in groups:
    if len(vals) >= 8:
        codex_ao, codex_cot = vals[6], vals[7]
        d = codex_cot - codex_ao
        print(f"{label!s:42s} n={len(vals):2d} CodexAO={codex_ao:5.1f} CoT={codex_cot:5.1f} delta={d:+6.1f}")
    else:
        print(f"{label!s:42s} n={len(vals):2d} {vals}")