import sys
import numpy as np
from PIL import Image

im = np.array(Image.open('assets/figs/gns-icml2020/fig2-architecture.png').convert('RGB'))
H, W, _ = im.shape
mask = im.min(axis=2) < 200

def cols(y0, y1, x0=0.0, x1=1.0):
    sub = mask[int(y0*H):int(y1*H), int(x0*W):int(x1*W)]
    s = sub.sum(axis=0)
    on = s > 0
    segs, start = [], None
    gap = 0; tol = 3
    for i, v in enumerate(on):
        if v:
            if start is None: start = i
            gap = 0
        else:
            if start is not None:
                gap += 1
                if gap > tol:
                    segs.append((start, i-gap)); start = None; gap = 0
    if start is not None: segs.append((start, len(on)))
    off = int(x0*W)
    print('COLS y%.2f-%.2f:' % (y0, y1), [(round((a+off)/W,3), round((b+off)/W,3)) for a,b in segs])

def rows(x0, x1, y0=0.0, y1=1.0):
    sub = mask[int(y0*H):int(y1*H), int(x0*W):int(x1*W)]
    s = sub.sum(axis=1)
    on = s > 0
    segs, start = [], None
    gap = 0; tol = 2
    for i, v in enumerate(on):
        if v:
            if start is None: start = i
            gap = 0
        else:
            if start is not None:
                gap += 1
                if gap > tol:
                    segs.append((start, i-gap)); start = None; gap = 0
    if start is not None: segs.append((start, len(on)))
    off = int(y0*H)
    print('ROWS x%.2f-%.2f:' % (x0, x1), [(round((a+off)/H,3), round((b+off)/H,3)) for a,b in segs])

which = sys.argv[1]
if which == 'a2':
    rows(0.0, 0.19, 0.08, 0.50)        # tank 1 vertical extent
    rows(0.40, 0.62, 0.14, 0.50)       # Update/d_theta loop extent
    rows(0.62, 0.99, 0.08, 0.50)       # tanks 3-4 extent
elif which == 'a':
    rows(0.0, 1.0, 0.0, 0.50)          # row (a) vertical extents incl divider
    cols(0.02, 0.08)                   # top labels X^t0, X~^tK
    cols(0.14, 0.20)                   # "Learned simulator" text + s_theta arrows
elif which == 'b':
    rows(0.10, 0.95, 0.44, 0.70)       # row (b) vertical extents
    cols(0.555, 0.645)                 # box band: X, enc box, G0, GN1/plus, ..., dec box, Y
    cols(0.505, 0.55)                  # label band: ENCODER, PROCESSOR, DECODER
elif which == 'cde':
    cols(0.695, 0.745)                 # text line (c)/(d)/(e)
    cols(0.76, 0.99, 0.0, 0.36)        # row c graph extent
    cols(0.76, 0.99, 0.36, 0.70)       # row d panel extent
    cols(0.76, 0.99, 0.70, 1.0)        # row e extent
    rows(0.03, 0.31, 0.65, 1.0)        # row c vertical extent
else:
    print('pick a|b|cde')