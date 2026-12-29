"""Probe fig2.png of av-conformer-icassp2021: extract marker values per SNR.

Reads the chart pixels, calibrates y via the dotted gridlines (10/20/30/40),
then reports the value of each colored series at each SNR column.
"""
import sys
from PIL import Image

path = sys.argv[1]
im = Image.open(path).convert("RGB")
W, H = im.size
px = im.load()

# --- gridline rows: grayish dotted horizontal lines inside plot area
gray_rows = []
for y in range(H):
    cnt = 0
    for x in range(80, W - 5, 2):
        r, g, b = px[x, y]
        if 140 <= r <= 235 and abs(r - g) < 25 and abs(g - b) < 25 and abs(r - b) < 25:
            cnt += 1
    if cnt > 60:
        gray_rows.append(y)
# cluster consecutive rows
clusters = []
for y in gray_rows:
    if clusters and y - clusters[-1][-1] <= 2:
        clusters[-1].append(y)
    else:
        clusters.append([y])
grid = [sum(c) / len(c) for c in clusters]
print("gridline rows:", [round(g, 1) for g in grid])
# expect 4 gridlines: 40,30,20,10 top->bottom
grid = grid[:4]
row40, row30, row20, row10 = grid

def val(y):
    return 10.0 + 30.0 * (row10 - y) / (row10 - row40)

# --- series colors: saturated pixels
def mask(pred):
    pts = []
    for y in range(45, H):  # skip legend band
        for x in range(W):
            r, g, b = px[x, y]
            if pred(r, g, b):
                pts.append((x, y))
    return pts

blue = mask(lambda r, g, b: b > 120 and b - r > 60 and b - g > 40)
red = mask(lambda r, g, b: r > 150 and r - g > 80 and r - b > 80)
olive = mask(lambda r, g, b: r > 150 and g > 130 and b < 100 and abs(r - g) < 60)
purple = mask(lambda r, g, b: r > 110 and b > 110 and g < r - 20 and g < b - 20 and b - r < 90)

def columns(pts, n=6):
    if not pts:
        return []
    xs = sorted(set(x for x, _ in pts))
    groups = []
    for x in xs:
        if groups and x - groups[-1][-1] <= 8:
            groups[-1].append(x)
        else:
            groups.append([x])
    centers = [sum(g) / len(g) for g in groups]
    # merge centers closer than 20 (marker width)
    merged = []
    for c in centers:
        if merged and c - merged[-1] < 25:
            merged[-1] = (merged[-1] + c) / 2
        else:
            merged.append(c)
    return merged

# x tick marks + labels: dark pixels below the axis line (~row 256)
ticks = []
for x in range(W):
    cnt = 0
    for y in range(258, 271):
        r, g, b = px[x, y]
        if r < 120 and g < 120 and b < 120:
            cnt += 1
    if cnt >= 2:
        ticks.append(x)
tcols = []
for x in ticks:
    if tcols and x - tcols[-1][-1] <= 4:
        tcols[-1].append(x)
    else:
        tcols.append([x])
cols = [sum(g) / len(g) for g in tcols]
# merge split label glyphs (e.g. "10" -> two groups)
merged = []
for c in cols:
    if merged and c - merged[-1] < 12:
        merged[-1] = (merged[-1] + c) / 2
    else:
        merged.append(c)
cols = merged
# drop y-axis / label-only columns: keep those with a series pixel nearby
allpts = blue + red + olive + purple
cols = [c for c in cols if any(abs(x - c) <= 8 for x, _ in allpts)]
print("tick x-centers:", [round(c) for c in cols])

for name, pts in [("V(blue)", blue), ("A(red)", red), ("AV(olive)", olive), ("logMel(purple)", purple)]:
    out = []
    for c in cols:
        ys = [y for x, y in pts if abs(x - c) <= 7]
        if ys:
            ys.sort()
            out.append(round(val(ys[len(ys) // 2]), 1))
        else:
            out.append(None)
    print(name, out)