import sys
from PIL import Image

p = sys.argv[1]
im = Image.open(p).convert("RGB")
w, h = im.size
px = im.load()

def bbox(x0, y0, x1, y1, pred):
    mnx, mny, mxx, mxy = w, h, 0, 0
    X0, X1 = int(x0 * w), int(x1 * w)
    Y0, Y1 = int(y0 * h), int(y1 * h)
    for yy in range(Y0, Y1):
        for xx in range(X0, X1):
            r, g, b = px[xx, yy]
            if pred(r, g, b):
                if xx < mnx: mnx = xx
                if xx + 1 > mxx: mxx = xx + 1
                if yy < mny: mny = yy
                if yy + 1 > mxy: mxy = yy + 1
    if mxx == 0:
        return None
    return [round(mnx / w, 3), round(mny / h, 3), round(mxx / w, 3), round(mxy / h, 3)]

nonwhite = lambda r, g, b: not (r > 245 and g > 245 and b > 245)
lightblue = lambda r, g, b: b > 180 and b > r + 15 and g > r + 5 and r > 120
redblue = lambda r, g, b: (r > 180 and b < 90 and g < 90) or (b > 180 and r < 90)

print("A images :", bbox(0.02, 0.28, 0.148, 0.96, nonwhite))
print("B swin   :", bbox(0.15, 0.30, 0.285, 0.93, lightblue))
print("C pool   :", bbox(0.285, 0.50, 0.395, 0.72, lightblue))
print("D mscale :", bbox(0.395, 0.38, 0.545, 0.775, nonwhite))
print("E heads  :", bbox(0.57, 0.29, 0.785, 0.95, lightblue))
print("F segimg :", bbox(0.79, 0.28, 0.96, 0.58, redblue))
print("G polyimg:", bbox(0.79, 0.58, 0.96, 0.96, nonwhite))