import sys
from PIL import Image

path = sys.argv[1]
y0f, y1f = float(sys.argv[2]), float(sys.argv[3])
im = Image.open(path).convert("RGB")
W, H = im.size
px = im.load()
cols = {}
for y in range(int(y0f * H), int(y1f * H)):
    for x in range(W):
        r, g, b = px[x, y]
        if b > 110 and b - r > 35 and b - g > 25:
            cols.setdefault(x, 0)
            cols[x] += 1
xs = sorted(cols)
groups = []
for x in xs:
    if groups and x - groups[-1][1] <= 8:
        groups[-1][1] = x
        groups[-1][2] += cols[x]
    else:
        groups.append([x, x, cols[x]])
print(f"size {W}x{H}")
for g in groups:
    if g[2] > 20:
        print(f"x {g[0]/W:.3f}-{g[1]/W:.3f} mass {g[2]}")
rows = {}
for y in range(int(y0f * H), int(y1f * H)):
    n = sum(1 for x in range(W) if (lambda rgb: rgb[2] > 110 and rgb[2] - rgb[0] > 35 and rgb[2] - rgb[1] > 25)(px[x, y]))
    if n:
        rows[y] = n
ys = sorted(rows)
print(f"y {ys[0]/H:.3f}-{ys[-1]/H:.3f}")