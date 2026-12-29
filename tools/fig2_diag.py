"""Diagnose fig2.png: find x-axis tick columns and axis row."""
import sys
from PIL import Image

path = sys.argv[1]
im = Image.open(path).convert("RGB")
W, H = im.size
px = im.load()
print("size:", W, H)

# dark pixel count per column, rows 250..280
for lo, hi in [(250, 258), (256, 266), (258, 270), (260, 275)]:
    cols = []
    for x in range(W):
        cnt = 0
        for y in range(lo, hi):
            r, g, b = px[x, y]
            if r < 120 and g < 120 and b < 120:
                cnt += 1
        if cnt >= 2:
            cols.append(x)
    # cluster
    groups = []
    for x in cols:
        if groups and x - groups[-1][-1] <= 4:
            groups[-1].append(x)
        else:
            groups.append([x])
    centers = [round(sum(g) / len(g)) for g in groups]
    print(f"rows {lo}-{hi}: {len(groups)} groups -> {centers}")