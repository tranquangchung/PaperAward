from PIL import Image

im = Image.open('assets/figs/livecodebench-iclr2025/fig3.png').convert('RGB')
px = im.load()


def greenish(r, g, b):
    return g - r > 8 and g - b > 8 and g > 140


for x in (1000, 1100, 1300):
    runs = []
    y = 90
    while y < 420:
        r, g, b = px[x, y]
        if greenish(r, g, b):
            y0 = y
            while y < 420:
                r, g, b = px[x, y]
                if not greenish(r, g, b):
                    break
                y += 1
            runs.append((y0, y - 1))
        y += 1
    print('col', x, runs)

for y in (200, 250, 300):
    runs = []
    x = 950
    while x < 1420:
        r, g, b = px[x, y]
        if greenish(r, g, b):
            x0 = x
            while x < 1420:
                r, g, b = px[x, y]
                if not greenish(r, g, b):
                    break
                x += 1
            runs.append((x0, x - 1))
        x += 1
    print('row', y, runs)

minx, miny, maxx, maxy = 9999, 9999, -1, -1
for y in range(0, 175):
    for x in range(555, 975):
        r, g, b = px[x, y]
        if (r + g + b) / 3 < 235:
            if x < minx:
                minx = x
            if x > maxx:
                maxx = x
            if y < miny:
                miny = y
            if y > maxy:
                maxy = y
print('cloud', minx, miny, maxx, maxy)