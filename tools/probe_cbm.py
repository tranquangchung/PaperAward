from PIL import Image
src = Image.open('assets/figs/concept-bottleneck-models-icml2020/teaser.png')
im = Image.new('RGB', src.size, (255, 255, 255))
if src.mode in ('RGBA', 'LA', 'P'):
    src = src.convert('RGBA')
    im.paste(src, mask=src.split()[-1])
else:
    im.paste(src.convert('RGB'))
print("mode:", src.mode)
W, H = im.size
px = im.load()

def dark(x, y):
    r, g, b = px[x, y]
    return r < 150 and g < 150 and b < 150

# 1. horizontal white-row gaps (rows with zero dark pixels)
rows = []
for y in range(H):
    d = sum(1 for x in range(0, W, 2) if dark(x, y))
    rows.append(d)
gaps = []
start = None
for y, d in enumerate(rows):
    if d == 0 and start is None:
        start = y
    elif d != 0 and start is not None:
        if y - start >= 4:
            gaps.append((start, y - 1))
        start = None
if start is not None:
    gaps.append((start, H - 1))
print("white row gaps:", gaps)

# 2. photo extents: top photo and bottom photo (large non-white blocks left half)
def isphoto(x, y):
    r, g, b = px[x, y]
    return not (r > 235 and g > 235 and b > 235)

# find x-extent of top photo: scan row y=200 for long run of photo pixels
def runs_h(y, minlen=20):
    runs = []
    s = None
    for x in range(W):
        if isphoto(x, y):
            if s is None: s = x
        else:
            if s is not None and x - s >= minlen: runs.append((s, x - 1))
            s = None
    if s is not None and W - s >= minlen: runs.append((s, W - 1))
    return runs

def runs_v(x, minlen=20):
    runs = []
    s = None
    for y in range(H):
        if isphoto(x, y):
            if s is None: s = y
        else:
            if s is not None and y - s >= minlen: runs.append((s, y - 1))
            s = None
    if s is not None and H - s >= minlen: runs.append((s, H - 1))
    return runs

print("row200 runs:", runs_h(200))
print("row500 runs:", runs_h(500))
print("col150 runs:", runs_v(150))

# 3. dark text/pixel extents in bands
def darkband(x0, x1, y0, y1, thr=150):
    xs, ys = [], []
    for y in range(y0, y1):
        for x in range(x0, x1):
            r, g, b = px[x, y]
            if r < thr and g < thr and b < thr:
                xs.append(x); ys.append(y)
    if not xs: return None
    return (min(xs), min(ys), max(xs), max(ys), len(xs))

# bands (guesses to refine)
print("input x title:", darkband(80, 300, 0, 45))
print("CNN top:", darkband(320, 420, 150, 240))
print("CNN bot:", darkband(320, 420, 480, 560))
print("concepts c title top:", darkband(420, 620, 45, 90))
print("top concept texts:", darkband(465, 700, 90, 310))
print("Regresssor:", darkband(465, 620, 165, 215))
print("task y top:", darkband(620, 806, 130, 175))
print("blue box top:", darkband(600, 806, 165, 245))
print("concepts c title bot:", darkband(420, 620, 365, 410))
print("bot concept texts:", darkband(465, 700, 410, 640))
print("Classifier:", darkband(465, 620, 495, 545))
print("task y bot:", darkband(620, 806, 450, 495))
print("blue box bot:", darkband(600, 806, 485, 580))