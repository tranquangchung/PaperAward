import sys
from PIL import Image

im = Image.open(sys.argv[1]).convert("RGB")
W, H = im.size
px = im.load()

def colrun(y0f, y1f, pred):
    runs = []
    x = 0
    while x < W:
        hit = any(pred(px[x, y]) for y in range(int(y0f * H), int(y1f * H)))
        if hit and not runs:
            s = x
        if not hit and runs and runs[-1][1] == s - 1:
            pass
        x += 1
    return runs

def spans(y0f, y1f, dark):
    # column runs where any pixel matches dark predicate
    res = []
    s = None
    for x in range(W):
        hit = False
        for y in range(int(y0f * H), int(y1f * H)):
            r, g, b = px[x, y]
            if dark(r, g, b):
                hit = True
                break
        if hit and s is None:
            s = x
        if not hit and s is not None:
            res.append((s, x - 1))
            s = None
    if s is not None:
        res.append((s, W - 1))
    return res

nonwhite = lambda r, g, b: not (r > 240 and g > 240 and b > 240)
dark = lambda r, g, b: r < 100 and g < 100 and b < 100

print("size", W, H)
for name, y0, y1 in [("TOP", 0.18, 0.40), ("BOT", 0.50, 0.70)]:
    bl = spans(y0, y1, nonwhite)
    print(name, "blocks", [(round(a / W, 3), round(b / W, 3)) for a, b in bl])
    for a, b in bl:
        if b - a > 20:
            dr = spans(y0, y1, dark)
            inner = [(x, y) for x, y in dr if x > a + 3 and y < b - 3]
            if inner:
                print("  text", round(inner[0][0] / W, 3), round(inner[-1][1] / W, 3))

# dashed lines: columns with dark pixels spanning both bands
dcols = []
for x in range(W):
    c = 0
    for y in range(int(0.10 * H), int(0.75 * H), 3):
        r, g, b = px[x, y]
        if dark(r, g, b):
            c += 1
    if c > 40:
        dcols.append(round(x / W, 3))
print("dashed", dcols)

# time arrow row: y with wide dark run
for y in range(int(0.7 * H), int(0.85 * H)):
    xs = [x for x in range(W) if dark(*px[x, y])]
    if len(xs) > 0.5 * W:
        print("arrow y", round(y / H, 3), round(min(xs) / W, 3), round(max(xs) / W, 3))
        break

# 'time' text bbox
dr = spans(0.80, 0.97, dark)
print("time-text x", [(round(a / W, 3), round(b / W, 3)) for a, b in dr])
rows = []
s = None
for y in range(int(0.80 * H), int(0.97 * H)):
    hit = any(dark(*px[x, y]) for x in range(int(0.4 * W), int(0.6 * W)))
    if hit and s is None:
        s = y
    if not hit and s is not None:
        rows.append((s, y - 1))
        s = None
if s is not None:
    rows.append((s, int(0.97 * H)))
print("time-text y", [(round(a / H, 3), round(b / H, 3)) for a, b in rows])

# row labels
for name, y0, y1 in [("WG1lbl", 0.20, 0.35), ("WG2lbl", 0.50, 0.65)]:
    dr = spans(y0, y1, dark)
    print(name, [(round(a / W, 3), round(b / W, 3)) for a, b in dr if a < 0.2 * W])
    rr = spans(y0, y1, dark)
# label y extent
for name, y0, y1 in [("WG1y", 0.15, 0.45), ("WG2y", 0.45, 0.75)]:
    s = None
    res = []
    for y in range(int(y0 * H), int(y1 * H)):
        hit = any(dark(*px[x, y]) for x in range(0, int(0.16 * W)))
        if hit and s is None:
            s = y
        if not hit and s is not None:
            res.append((s, y - 1))
            s = None
    print(name, [(round(a / H, 3), round(b / H, 3)) for a, b in res])

# ellipses
for name, y0, y1 in [("ELL1", 0.15, 0.40), ("ELL2", 0.50, 0.70)]:
    dr = spans(y0, y1, dark)
    print(name, [(round(a / W, 3), round(b / W, 3)) for a, b in dr if a > 0.85 * W])