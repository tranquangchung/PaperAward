import sys, re
path, pat = sys.argv[1], sys.argv[2]
ctx = int(sys.argv[3]) if len(sys.argv) > 3 else 4
maxm = int(sys.argv[4]) if len(sys.argv) > 4 else 3
rx = re.compile(pat)
lines = open(path, errors='ignore').read().splitlines()
hits = [i for i, l in enumerate(lines) if rx.search(l)][:maxm]
shown = set()
for i in hits:
    lo, hi = max(0, i - ctx), min(len(lines), i + ctx + 1)
    rng = range(lo, hi)
    if rng and rng[0] in shown:
        continue
    for j in rng:
        if j not in shown:
            shown.add(j)
            mark = '>' if j == i else ' '
            t = lines[j].strip()[:150]
            print(f"{mark}L{j+1}: {t}")
    print('---')