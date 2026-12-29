"""Measure glyph extents in fig1.png of deepclustering-icassp2016 (769x723).
Prints dark-pixel runs so box borders can avoid cutting labels/ticks."""
from PIL import Image

im = Image.open("assets/figs/deepclustering-icassp2016/fig1.png").convert("L")
W, H = im.size
px = im.load()

def dark_runs_x(x0, x1, y0, y1, thr=90):
    """Return list of (start,end) x-ranges with >=1 dark pixel in y band."""
    runs = []
    inrun = False
    for x in range(x0, x1):
        hit = any(px[x, y] < thr for y in range(y0, y1))
        if hit and not inrun:
            s = x; inrun = True
        elif not hit and inrun:
            runs.append((s, x - 1)); inrun = False
    if inrun:
        runs.append((s, x1 - 1))
    return runs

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

print("size", W, H)
# 1) left strip: glyph column ranges per panel (label + tick digits)
for name, y0, y1 in [("row1", 5, 200), ("row2", 230, 425), ("row3", 470, 655)]:
    print("leftcols", name, dark_runs_x(0, 70, y0, y1))
# 2) horizontal runs of dark glyphs in x 20..60 (digit bands) around borders
for name, y0, y1 in [("b205-235", 195, 245), ("b420-480", 415, 485), ("b640-723", 640, 723)]:
    print("hrows", name, dark_runs_y(y0, y1, 20, 60))
# 3) 'Time (s)' text extent: x range and y range
print("times_x", dark_runs_x(250, 560, 685, 723))
print("times_y", dark_runs_y(670, 723, 250, 560))
# 4) bottom tick digits row extent (x band of digits)
print("botx_ticks", dark_runs_x(60, 769, 655, 682))
print("botx_tickrows", dark_runs_y(645, 690, 60, 769))