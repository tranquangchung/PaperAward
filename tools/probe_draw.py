import sys
from PIL import Image

im = Image.open('assets/figs/draw-icml2015/Figure_2.png').convert('L')
W, H = im.size
px = im.load()

def dark_cols(thr=128, frac=0.02):
    cols = []
    for x in range(W):
        n = sum(1 for y in range(H) if px[x, y] < thr)
        if n / H > frac:
            cols.append(x)
    return cols

def dark_rows(thr=128, frac=0.02):
    rows = []
    for y in range(H):
        n = sum(1 for x in range(W) if px[x, y] < thr)
        if n / W > frac:
            rows.append(y)
    return rows

def bands(vals):
    out = []
    for v in vals:
        if out and v == out[-1][1] + 1:
            out[-1][1] = v
        else:
            out.append([v, v])
    return out

cols = dark_cols()
rows = dark_rows()
print('W,H =', W, H)
print('col bands (frac x0..x1):')
for a, b in bands(cols):
    print(f'  {a/W:.3f}..{b/W:.3f}  ({a}..{b})')
print('row bands (frac y0..y1):')
for a, b in bands(rows):
    print(f'  {a/H:.3f}..{b/H:.3f}  ({a}..{b})')

# right edge check: any dark pixel in last 8 columns?
edge = sum(1 for x in range(W - 8, W) for y in range(H) if px[x, y] < 128)
print('dark px in last 8 cols:', edge)
# bottom edge
edge_b = sum(1 for y in range(H - 6, H) for x in range(W) if px[x, y] < 128)
print('dark px in last 6 rows:', edge_b)