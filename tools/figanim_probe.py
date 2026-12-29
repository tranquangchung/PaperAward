import sys
from PIL import Image

im = Image.open(sys.argv[1]).convert('RGB')
w, h = im.size
px = im.load()
mode = sys.argv[2]
print('size', w, h)

if mode == 'bands':
    x0, x1 = int(float(sys.argv[3]) * w), int(float(sys.argv[4]) * w)
    thr = max(8, (x1 - x0) * 0.12)
    run = None
    for y in range(h):
        c = 0
        for x in range(x0, x1):
            r, g, b = px[x, y]
            if max(r, g, b) - min(r, g, b) > 40 or max(r, g, b) < 120:
                c += 1
        if c > thr:
            run = [y, y] if run is None else [run[0], y]
        elif run:
            print('band y %.3f-%.3f' % (run[0] / h, (run[1] + 1) / h))
            run = None
    if run:
        print('band y %.3f-%.3f' % (run[0] / h, (run[1] + 1) / h))
elif mode == 'orange':
    pts = [(x, y) for y in range(h) for x in range(w)
           if px[x, y][0] > 180 and 80 < px[x, y][1] < 200 and px[x, y][2] < 100]
    pts.sort(key=lambda p: p[1])
    groups = []
    for p in pts:
        if groups and p[1] - groups[-1][1][-1][1] <= 4:
            groups[-1][1].append(p)
        else:
            groups.append([[p], [p]])
    for head, tail in groups:
        xs = [q[0] for q in head + tail]
        ys = [q[1] for q in head + tail]
        # split wide groups into x-clusters (multiple boxes on one row)
        print('rect x %.3f-%.3f y %.3f-%.3f (n=%d)' % (
            min(xs) / w, max(xs) / w, min(ys) / h, max(ys) / h, len(head) + len(tail)))