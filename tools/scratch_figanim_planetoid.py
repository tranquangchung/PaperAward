import numpy as np
from PIL import Image

im = np.asarray(Image.open('assets/figs/planetoid-icml2016/fig1.png').convert('RGB')).astype(int)
H, W = im.shape[:2]
print('W,H =', W, H)
mn = np.minimum(np.minimum(im[..., 0], im[..., 1]), im[..., 2])
ink = mn < 225
lg = (mn >= 200) & (mn < 246)
red = (mn < 200) & (im[..., 0] - im[..., 1] > 40)


def colruns(r0, r1, mask):
    cols = np.where(mask[r0:r1 + 1].any(axis=0))[0]
    out = []
    for c in cols:
        if out and c == out[-1][1] + 1:
            out[-1][1] = c
        else:
            out.append([c, c])
    return [tuple(x) for x in out]


def rowruns(c0, c1, mask):
    rows = np.where(mask[:, c0:c1 + 1].any(axis=1))[0]
    out = []
    for r in rows:
        if out and r == out[-1][1] + 1:
            out[-1][1] = r
        else:
            out.append([r, r])
    return [tuple(x) for x in out]


print('ink colruns rows170-200:', colruns(170, 200, ink))
print('red colruns rows170-200:', colruns(170, 200, red))
print('ink rowruns cols336-488:', rowruns(336, 488, ink))
print('ink counts cols330-346 rows170-200:', [(c, int(ink[170:201, c].sum())) for c in range(330, 347)])
print('lg rows 340-396 cols12-177:', [(r, int(lg[r, 12:178].sum())) for r in range(350, 397) if lg[r, 12:178].any()])
for r in (40, 41, 42, 43, 359, 360, 361, 362, 363, 364, 365):
    print('row', r, 'ink', int(ink[r].sum()), 'lg', int(lg[r].sum()))
print('top title ink rowruns cols90-330:', rowruns(90, 330, ink[0:46]))
print('bottom title ink rowruns cols10-250 rows360-396:', rowruns(10, 250, ink[360:397]))