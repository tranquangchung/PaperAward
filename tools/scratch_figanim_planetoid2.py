import numpy as np
from PIL import Image

im = np.asarray(Image.open('assets/figs/planetoid-icml2016/fig1.png').convert('RGB')).astype(int)
mn = np.minimum(np.minimum(im[..., 0], im[..., 1]), im[..., 2])
ink = mn < 225


def rowruns(c0, c1, r0, r1):
    rows = np.where(ink[r0:r1 + 1, c0:c1 + 1].any(axis=1))[0] + r0
    out = []
    for r in rows:
        if out and r == out[-1][1] + 1:
            out[-1][1] = r
        else:
            out.append([r, r])
    return [tuple(x) for x in out]


print('ink rowruns cols53-334 rows150-215:', rowruns(53, 334, 150, 215))
print('ink rows14-40 cols0-99:', int(ink[14:41, 0:100].sum()), 'cols320-488:', int(ink[14:41, 320:489].sum()))
Image.open('assets/figs/planetoid-icml2016/fig1.png').convert('RGB').crop((40, 160, 345, 212)).resize((610, 104)).save('/tmp/fig1_midtext.png')