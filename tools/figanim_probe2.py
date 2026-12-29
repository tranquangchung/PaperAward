import sys
from PIL import Image

im = Image.open(sys.argv[1]).convert('RGB')
w, h = im.size
px = im.load()
x0 = int(float(sys.argv[2]) * w)
x1 = int(float(sys.argv[3]) * w)

bands = []
inb = False
start = 0
for y in range(h):
    cnt = 0
    for x in range(x0, x1, 2):
        r, g, b = px[x, y]
        if r > 190 and g > 190 and b > 190:
            cnt += 1
    if cnt > 2 and not inb:
        inb = True
        start = y
    elif cnt <= 2 and inb:
        inb = False
        bands.append((round(start / h, 3), round(y / h, 3)))
if inb:
    bands.append((round(start / h, 3), 1.0))
print('bright bands x', sys.argv[2], sys.argv[3], bands)