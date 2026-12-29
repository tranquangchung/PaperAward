import sys
import numpy as np
from PIL import Image

f = sys.argv[1]
mode = sys.argv[2]
im = np.asarray(Image.open('assets/figs/deep-vib-iclr2017/%s.png' % f).convert('RGB')).astype(int)
ink = np.minimum(np.minimum(im[..., 0], im[..., 1]), im[..., 2]) < 225
H, W = ink.shape
if mode == 'rows':
    # contiguous row bands
    r = ink.any(axis=1)
    bands = []
    s = None
    for i in range(H):
        if r[i] and s is None:
            s = i
        elif not r[i] and s is not None:
            bands.append((s, i))
            s = None
    if s is not None:
        bands.append((s, H))
    print('row bands', bands)
elif mode == 'cols':
    y0, y1 = int(sys.argv[3]), int(sys.argv[4])
    c = ink[y0:y1].any(axis=0)
    runs = []
    s = None
    for i in range(W):
        if c[i] and s is None:
            s = i
        elif not c[i] and s is not None:
            runs.append((s, i))
            s = None
    if s is not None:
        runs.append((s, W))
    print('col runs rows%d-%d' % (y0, y1), runs)
elif mode == 'blankcols':
    # fully blank columns within a row band
    y0, y1 = int(sys.argv[3]), int(sys.argv[4])
    blank = [i for i in range(W) if not ink[y0:y1, i].any()]
    print('blank cols', blank)
elif mode == 'blankrows':
    x0, x1 = int(sys.argv[3]), int(sys.argv[4])
    blank = [i for i in range(H) if not ink[i, x0:x1].any()]
    print('blank rows', blank)