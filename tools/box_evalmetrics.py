import sys
from PIL import Image

im = Image.open(sys.argv[1]).convert("RGB")
w, h = im.size
px = im.load()

def bbox(x0, y0, x1, y1, pred):
    mnx, mny, mxx, mxy = w, h, 0, 0
    for yy in range(int(y0 * h), min(int(y1 * h), h)):
        for xx in range(int(x0 * w), min(int(x1 * w), w)):
            if pred(*px[xx, yy]):
                mnx = min(mnx, xx); mny = min(mny, yy)
                mxx = max(mxx, xx); mxy = max(mxy, yy)
    if mxx == 0:
        return None
    return [round(mnx / w, 3), round(mny / h, 3), round((mxx + 1) / w, 3), round((mxy + 1) / h, 3)]

nonwhite = lambda r, g, b: not (r > 245 and g > 245 and b > 245)

print("left band ", bbox(0.0, 0.09, 0.152, 0.81, nonwhite))
print("bottom band", bbox(0.14, 0.80, 0.98, 0.96, nonwhite))
print("matrix    ", bbox(0.15, 0.10, 0.97, 0.802, nonwhite))
print("colorbar  ", bbox(0.10, 0.0, 0.98, 0.075, nonwhite))
dark = lambda r, g, b: r < 200 and g < 200 and b < 200
print("r2 lbl    ", bbox(0.0, 0.66, 0.15, 0.705, nonwhite))
print("r1 lbl    ", bbox(0.0, 0.625, 0.15, 0.67, nonwhite))
print("r3 lbl    ", bbox(0.0, 0.695, 0.15, 0.735, nonwhite))
runs = []
inrun = False
for yy in range(int(0.60 * h), min(int(0.78 * h), h)):
    has = any(nonwhite(*px[xx, yy]) for xx in range(int(0.101 * w), int(0.131 * w)))
    if has and not inrun:
        start = yy
        inrun = True
    elif not has and inrun:
        runs.append((round(start / h, 3), round(yy / h, 3)))
        inrun = False
print("lbl runs  ", runs)
salmon = lambda r, g, b: r > 240 and g > 130 and b < 215
for k in range(13, 20):
    xc = 0.156 + (k + 0.5) * 0.0389
    ya, yb = 0.107 + k * 0.03465 - 0.012, 0.107 + (k + 1) * 0.03465 + 0.012
    rr = []
    inr = False
    for yy in range(int(ya * h), min(int(yb * h), h)):
        has = salmon(*px[int(xc * w), yy])
        if has and not inr:
            st = yy
            inr = True
        elif not has and inr:
            rr.append((round(st / h, 3), round(yy / h, 3)))
            inr = False
    if inr:
        rr.append((round(st / h, 3), "open"))
    print(f"diag k={k} x={xc:.3f}", rr)