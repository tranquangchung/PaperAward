import sys
from PIL import Image

im = Image.open(sys.argv[1]).convert('RGB')
w, h = im.size
px = im.load()

def classify(r, g, b):
    if r < 110 and g < 110 and b < 110:
        return 'D'
    if r < 246 and g < 246 and b < 246:
        return 'N'
    return '.'

for spec in sys.argv[2:]:
    kind, a, x0, x1 = spec.split(',')
    a = float(a); x0 = float(x0); x1 = float(x1)
    if kind == 'r':
        n = int(a * h); L0, L1 = int(x0 * w), min(int(x1 * w), w - 1); tot = w
    else:
        n = int(a * w); L0, L1 = int(x0 * h), min(int(x1 * h), h - 1); tot = h
    runs = []
    for i in range(L0, L1 + 1):
        x, y = (i, n) if kind == 'r' else (n, i)
        t = classify(*px[x, y])
        if runs and runs[-1][0] == t:
            runs[-1][2] = i
        else:
            runs.append([t, i, i])
    out = []
    for t, p, q in runs:
        if t == '.' or (q - p + 1) < 1:
            continue
        out.append(f"{t}{p/tot:.3f}-{(q+1)/tot:.3f}")
    print(spec, '=>', ' '.join(out))