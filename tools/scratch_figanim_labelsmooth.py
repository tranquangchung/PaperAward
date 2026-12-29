import numpy as np
from PIL import Image

im = np.asarray(Image.open('assets/figs/label-smoothing-neurips2019/fig2.png').convert('RGB')).astype(int)
mn = np.minimum(np.minimum(im[..., 0], im[..., 1]), im[..., 2])
ink = mn < 225
H, W = ink.shape
print('W,H', W, H)

cols = np.where(ink.any(axis=0))[0]
runs = []
for c in cols:
    if runs and c == runs[-1][1] + 1:
        runs[-1][1] = c
    else:
        runs.append([c, c])
print('ink colruns:', [tuple(x) for x in runs])

rows = np.where(ink.any(axis=1))[0]
rruns = []
for r in rows:
    if rruns and r == rruns[-1][1] + 1:
        rruns[-1][1] = r
    else:
        rruns.append([r, r])
print('ink rowruns:', [tuple(x) for x in rruns])

# stray dot at right: check cols > 845
print('cols>845 rows:', np.where(ink[:, 846:].any(axis=1))[0].tolist()[:20])

# legend boxes: legend has a thin border rectangle. Look at left panel region rows 30-120 cols 80-290
lg = (mn >= 225) & (mn < 250)
# find dense horizontal line segments (legend border top/bottom) in left half
for name, c0, c1 in [('left', 60, 300), ('right', 480, 730)]:
    for r in range(20, 130):
        cnt = int(lg[r, c0:c1].sum() + ink[r, c0:c1].sum())
        if cnt > 100:
            print(name, 'hline row', r, cnt)