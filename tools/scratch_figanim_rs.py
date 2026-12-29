import sys
import numpy as np
from PIL import Image

path = sys.argv[1]
im = np.asarray(Image.open(path).convert("RGB")).astype(int)
H, W, _ = im.shape
print("W,H =", W, H)
ink = np.minimum(np.minimum(im[..., 0], im[..., 1]), im[..., 2]) < 225

mode = sys.argv[2] if len(sys.argv) > 2 else "cols"
if mode == "cols":
    colink = ink.any(axis=0)
    runs = []
    start = None
    for c in range(W):
        if not colink[c] and start is None:
            start = c
        elif colink[c] and start is not None:
            runs.append((start, c - 1))
            start = None
    if start is not None:
        runs.append((start, W - 1))
    print("blank col runs:", runs)
elif mode == "colruns":
    lo, hi = int(sys.argv[3]), int(sys.argv[4])
    for c in range(lo, hi):
        cols = np.argwhere(ink[:, c]).flatten()
        if len(cols):
            # contiguous row runs
            rr = []
            s = cols[0]
            p = cols[0]
            for r in cols[1:]:
                if r > p + 1:
                    rr.append((s, p))
                    s = r
                p = r
            rr.append((s, p))
            print(c, rr)
elif mode == "rowruns":
    lo, hi = int(sys.argv[3]), int(sys.argv[4])
    for r in range(lo, hi):
        cols = np.argwhere(ink[r]).flatten()
        if len(cols):
            rr = []
            s = cols[0]
            p = cols[0]
            for c in cols[1:]:
                if c > p + 1:
                    rr.append((s, p))
                    s = c
                p = c
            rr.append((s, p))
            print(r, rr)