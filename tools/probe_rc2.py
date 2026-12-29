from PIL import Image

im = Image.open('assets/figs/rc-adversarial-emnlp2017/fig2.png').convert('L')
W, H = im.size
px = im.load()

def coldark(x, y0, y1, thr=100):
    n = 0
    for y in range(y0, y1, 2):
        if px[x, y] < thr:
            n += 1
    return n / ((y1 - y0) / 2)

# columns near the middle: check per-half
print('-- mid columns, top half (y 0..330) / bottom half (y 370..660) --')
for x in range(560, 625):
    a = coldark(x, 0, 330)
    b = coldark(x, 370, 660)
    if a > 0.5 or b > 0.5:
        print('x=%d %.3f top=%.2f bot=%.2f' % (x, x / W, a, b))

# right panel horizontal borders
def rowdark(y, x0, x1, thr=100):
    n = 0
    for x in range(x0, x1, 2):
        if px[x, y] < thr:
            n += 1
    return n / ((x1 - x0) / 2)

print('-- right-half rows with >60% dark --')
for y in range(H):
    if rowdark(y, 610, 1135) > 0.6:
        print('y=%d %.3f' % (y, y / H))