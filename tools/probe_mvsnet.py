import sys
import numpy as np
from PIL import Image

im = np.array(Image.open('assets/figs/mvsnet-eccv2018/fig1.png').convert('RGB'))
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
if which == 'left':
    rows(0.0, 0.31, 0.0, 1.0)           # vertical extents: images, towers, bottom label
    cols(0.30, 0.62, 0.0, 0.50)         # ref row: images, tower, fan
    cols(0.79, 0.90, 0.0, 0.50)         # bottom stage labels left half
elif which == 'mid':
    cols(0.42, 0.64, 0.30, 0.72)        # fan, variance metric, big cubes, soft argmin
    rows(0.44, 0.66, 0.05, 0.70)        # cost volume stack vertical extent
elif which == 'right':
    cols(0.26, 0.62, 0.62, 1.0)         # soft argmin, concat, bars, refine area
    rows(0.62, 1.0, 0.15, 0.75)         # right side vertical extents
    cols(0.79, 0.90, 0.45, 1.0)         # bottom stage labels right half
elif which == 'var':
    cols(0.60, 0.78, 0.28, 0.75)        # variance metric, soft argmin, cube bottoms
    cols(0.85, 0.97, 0.0, 1.0)          # all four bottom stage labels
    rows(0.28, 0.50, 0.0, 0.55)         # tower1/shared-weights/source2 vertical bands
    rows(0.14, 0.28, 0.0, 0.55)         # tower column vertical bands
elif which == 'rgt':
    cols(0.24, 0.44, 0.60, 1.0)         # initial depth, loss0, GT
    cols(0.44, 0.62, 0.60, 1.0)         # refine: concat, bars, plus, refined map
    cols(0.62, 0.80, 0.60, 1.0)         # refined map label row
    rows(0.70, 0.78, 0.15, 0.90)        # refine column vertical extent
    rows(0.85, 0.98, 0.15, 0.90)        # GT column vertical extent
elif which == 'sa':
    def cols1(y0, y1, x0, x1, tol=1):
        sub = mask[int(y0*H):int(y1*H), int(x0*W):int(x1*W)]
        s = sub.sum(axis=0)
        on = s > 0
        segs, start = [], None
        gap = 0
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
        print('COLS1 y%.2f-%.2f:' % (y0, y1), [(round((a+off)/W,3), round((b+off)/W,3)) for a,b in segs])
    cols1(0.62, 0.80, 0.58, 0.82)
    cols1(0.58, 0.80, 0.58, 0.82)
    rows(0.60, 0.76, 0.55, 0.85)
else:
    print('pick left|mid|right|var|rgt|sa')