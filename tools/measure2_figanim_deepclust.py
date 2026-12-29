"""Precise glyph measurement v2 for deepclustering fig1.png (769x723).
Tick-digit band only (x36-53) to avoid plot pixels; find panel left spine x."""
from PIL import Image

im = Image.open("assets/figs/deepclustering-icassp2016/fig1.png").convert("L")
W, H = im.size
px = im.load()

def dark_runs_y(y0, y1, x0, x1, thr=90):
    runs = []
    inrun = False
    for y in range(y0, y1):
        hit = any(px[x, y] < thr for x in range(x0, x1))
        if hit and not inrun:
            s = y; inrun = True
        elif not hit and inrun:
            runs.append((s, y - 1)); inrun = False
    if inrun:
        runs.append((s, y1 - 1))
    return runs

# tick digits live at x40-49; use x36-53 band (plot content starts ~55)
print("r1_0", dark_runs_y(150, 240, 36, 53))   # row1 bottom tick '0'
print("r2_4", dark_runs_y(225, 265, 36, 53))   # row2 top tick '4'
print("r2_0", dark_runs_y(400, 450, 36, 53))   # row2 bottom tick '0'
print("r3_4", dark_runs_y(445, 505, 36, 53))   # row3 top tick '4'
print("r3_0", dark_runs_y(610, 665, 36, 53))   # row3 bottom tick '0'
# left spine: fraction of dark pixels per column x44-80 over each panel
for name, y0, y1 in [("row1", 10, 215), ("row2", 232, 440), ("row3", 452, 650)]:
    cols = []
    for x in range(44, 80):
        c = sum(1 for y in range(y0, y1) if px[x, y] < 90)
        if c > 0.5 * (y1 - y0):
            cols.append(x)
    print("spine", name, cols[:8])