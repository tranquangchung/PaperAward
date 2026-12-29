from PIL import Image
im = Image.open('assets/figs/livecodebench-iclr2025/fig3.png').convert('RGB')
W, H = im.size
print('size', W, H)
px = im.load()

def bbox_of(pred):
    xs0, ys0, xs1, ys1 = W, H, -1, -1
    for y in range(H):
        for x in range(W):
            if pred(*px[x, y]):
                if x < xs0: xs0 = x
                if x > xs1: xs1 = x
                if y < ys0: ys0 = y
                if y > ys1: ys1 = y
    return xs0, ys0, xs1, ys1

def red(r, g, b): return r > 180 and g < 90 and b < 90
def green(r, g, b): return g > 140 and r < 120 and b < 120
def blueish(r, g, b): return b > 150 and r < 110 and g < 110

for name, pred in [('red', red), ('green', green), ('blue', blueish)]:
    b = bbox_of(pred)
    print(name, b, [round(v / (W if i % 2 == 0 else H), 3) for i, v in enumerate(b)])

# column profile of non-white pixels in bottom half (y 0.6H..0.99H) to find gray boxes
y0, y1 = int(0.63 * H), int(0.97 * H)
cols = []
for x in range(W):
    n = 0
    for y in range(y0, y1, 3):
        r, g, b = px[x, y]
        if r + g + b < 690:
            n += 1
    cols.append(n)
runs = []
in_run = False
for x, n in enumerate(cols):
    if n > 8 and not in_run:
        start = x; in_run = True
    elif n <= 8 and in_run:
        runs.append((start, x)); in_run = False
if in_run: runs.append((start, W))
runs = [r for r in runs if r[1] - r[0] > 60]
print('bottom col runs:', [(a, b, round(a/W,3), round(b/W,3)) for a, b in runs])

# row profile full width to find the horizontal divider and box tops
rows = []
for y in range(H):
    n = 0
    for x in range(0, W, 3):
        r, g, b = px[x, y]
        if r + g + b < 690:
            n += 1
    rows.append(n)
prev = 0
for y in range(H):
    if rows[y] > 30 and prev <= 30:
        print('row start', y, round(y / H, 3))
    prev = rows[y]