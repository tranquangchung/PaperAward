from PIL import Image

im = Image.open('assets/figs/rc-adversarial-emnlp2017/fig2.png').convert('L')
W, H = im.size
px = im.load()

def rowfrac(y, x0, x1, thr=120):
    n = 0
    for x in range(x0, x1, 2):
        if px[x, y] < thr:
            n += 1
    return n / ((x1 - x0) / 2)

print('-- left-half rows 330..380 --')
for y in range(330, 381):
    f = rowfrac(y, 60, 580)
    if f > 0.05:
        print('y=%d %.3f %.2f' % (y, y / H, f))

print('-- right panel text bands (x 615..1130), thr rows >3%% --')
bands = []
cur = None
for y in range(0, H):
    f = rowfrac(y, 615, 1130)
    on = f > 0.03
    if on and cur is None:
        cur = y
    if not on and cur is not None:
        bands.append((cur, y - 1))
        cur = None
if cur is not None:
    bands.append((cur, H - 1))
for a, b in bands:
    print('band %.3f..%.3f  (y %d..%d)' % (a / H, (b + 1) / H, a, b))