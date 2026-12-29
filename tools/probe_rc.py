from PIL import Image
import sys

im = Image.open('assets/figs/rc-adversarial-emnlp2017/fig2.png').convert('L')
W, H = im.size
px = im.load()
print('native', W, H)

def darkcol(x):
    n = 0
    for y in range(0, H, 3):
        if px[x, y] < 100:
            n += 1
    return n

def darkrow(y):
    n = 0
    for x in range(0, W, 3):
        if px[x, y] < 100:
            n += 1
    return n

# vertical panel borders: columns that are dark over a long span
print('-- columns with >55% dark --')
for x in range(W):
    f = darkcol(x) / (H // 3)
    if f > 0.55:
        print('x=%d %.3f' % (x, x / W))

print('-- rows with >30% dark (left half) --')
for y in range(H):
    n = 0
    for x in range(0, W // 2, 2):
        if px[x, y] < 100:
            n += 1
    if n / (W // 4) > 0.30:
        print('y=%d %.3f' % (y, y / H))