"""Print ink-free column gaps (as fractions of width) inside given windows."""
import sys
from PIL import Image
import numpy as np

img = np.array(Image.open(sys.argv[1]).convert("L"))
H, W = img.shape
ink = (img < 240).sum(axis=0)  # ink pixels per column
for win in sys.argv[2:]:
    x0, x1 = (float(t) for t in win.split(","))
    a, b = int(x0 * W), int(x1 * W)
    runs, start = [], None
    for x in range(a, b + 1):
        if ink[x] == 0:
            if start is None:
                start = x
        else:
            if start is not None:
                runs.append((start, x - 1))
                start = None
    if start is not None:
        runs.append((start, b))
    print(win, "gaps:", [(round(s / W, 4), round(e / W, 4)) for s, e in runs if e - s > 4])