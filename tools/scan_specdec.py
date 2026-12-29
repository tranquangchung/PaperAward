import sys
from PIL import Image
import numpy as np

im = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(int)
H, W, _ = im.shape
print('size', W, H)

R, G, B = im[:, :, 0], im[:, :, 1], im[:, :, 2]
green = (G > 100) & (G - R > 40) & (G - B > 40)
red = (R > 130) & (R - G > 60) & (R - B > 60)
blue = (B > 100) & (B - R > 40) & (B - G > 40)
dark = im.min(axis=2) < 120

# row bands: any colored or dark content
content = green | red | blue | dark
prof = content.sum(axis=1)
rows = []
in_run = False
for y in range(H):
    if prof[y] > 2 and not in_run:
        y0, in_run = y, True
    elif prof[y] <= 2 and in_run:
        rows.append((y0, y - 1)); in_run = False
if in_run:
    rows.append((y0, H - 1))
lines = []
for a, b in rows:
    if b - a <= 3:
        continue
    if lines and a - lines[-1][1] <= 8:
        lines[-1] = (lines[-1][0], b)
    else:
        lines.append((a, b))
print('lines (y0,y1,frac):')
for a, b in lines:
    print(f'  {a}-{b}  y {a/H:.3f}-{(b+1)/H:.3f}')
rows = lines

def xruns(mask, y0, y1, minw=3):
    col = mask[y0:y1 + 1].sum(axis=0) > 0
    out, in_run = [], False
    for x in range(W):
        if col[x] and not in_run:
            x0, in_run = x, True
        elif not col[x] and in_run:
            if x - x0 >= minw:
                out.append((x0, x - 1))
            in_run = False
    if in_run and W - x0 >= minw:
        out.append((x0, W - 1))
    return out

# per requested row index (1-based from list above), print color x-extents
for idx in [int(a) for a in sys.argv[2:]]:
    a, b = rows[idx - 1]
    print(f'--- row {idx} (y {a/H:.3f}-{(b+1)/H:.3f})')
    for name, m in [('green', green), ('red', red), ('blue', blue), ('dark', dark)]:
        runs = xruns(m, a, b)
        # merge runs closer than 12px (letters within a token)
        merged = []
        for x0, x1 in runs:
            if merged and x0 - merged[-1][1] <= 12:
                merged[-1] = (merged[-1][0], x1)
            else:
                merged.append((x0, x1))
        s = ', '.join(f'{x0/W:.3f}-{x1/W:.3f}' for x0, x1 in merged)
        print(f'  {name}: {s}')