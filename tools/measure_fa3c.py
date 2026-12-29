from PIL import Image
import sys

im = Image.open(sys.argv[1]).convert('RGB')
W, H = im.size
px = im.load()

def sat(p): return max(p) - min(p)
def lum(p): return (p[0] + p[1] + p[2]) / 3.0

# Row y-extents: colored pixels per row
runs = []
inr = False
s = 0
for y in range(H):
    c = 0
    for x in range(0, W, 2):
        if sat(px[x, y]) > 30:
            c += 1
    if c >= 25 and not inr:
        inr, s = True, y
    elif c < 25 and inr:
        inr = False
        runs.append((round(s / H, 3), round(y / H, 3)))
if inr:
    runs.append((round(s / H, 3), 1.0))
print('ROWY', runs)

# Dashed-line candidates: gray columns, tall span, multiple gaps
for x in range(W):
    ys = [y for y in range(H) if sat(px[x, y]) < 25 and 90 < lum(px[x, y]) < 215]
    if len(ys) >= 25 and (ys[-1] - ys[0]) / H >= 0.35:
        gaps = sum(1 for a, b in zip(ys, ys[1:]) if b - a > 3)
        print('CAND', round(x / W, 3), round(ys[0] / H, 3), round(ys[-1] / H, 3), len(ys), gaps)

# White block-text y-extent inside known text runs
def text_y(x0, x1, y0, y1):
    ys = []
    for x in range(int(x0 * W), int(x1 * W)):
        for y in range(int(y0 * H), int(y1 * H)):
            if min(px[x, y]) > 235 and any(
                sat(px[min(W - 1, x + dx), min(H - 1, y + dy)]) > 30
                for dx, dy in ((0, 3), (0, -3), (3, 0), (-3, 0))
            ):
                ys.append(y)
                break
    return (round(min(ys) / H, 3), round(max(ys) / H, 3)) if ys else None

print('T1y', text_y(0.342, 0.477, 0.05, 0.5))
print('T2y', text_y(0.544, 0.605, 0.05, 0.5))
print('B2y', text_y(0.473, 0.609, 0.4, 0.85))
print('B3y', text_y(0.674, 0.738, 0.4, 0.85))