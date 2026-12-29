from PIL import Image
import numpy as np

im = np.array(Image.open('assets/figs/lstm-cnn-crf-acl2016/fig3.png').convert('L'))
H, W = im.shape
dark = im < 120

def runs(profile):
    out, start = [], None
    for i, v in enumerate(profile):
        if v and start is None:
            start = i
        elif not v and start is not None:
            out.append((start, i - 1))
            start = None
    if start is not None:
        out.append((start, len(profile) - 1))
    return out

rowc = dark.sum(axis=1)
print("H,W", H, W)
print("ROW bands (y0..y1, frac):")
for a, b in runs(rowc > 3):
    print(f"  {a}..{b}  ({a/H:.3f}..{(b+1)/H:.3f})  max={rowc[a:b+1].max()}")

colc = dark.sum(axis=0)
print("COL bands (x0..x1, frac):")
for a, b in runs(colc > 3):
    print(f"  {a}..{b}  ({a/W:.3f}..{(b+1)/W:.3f})  max={colc[a:b+1].max()}")