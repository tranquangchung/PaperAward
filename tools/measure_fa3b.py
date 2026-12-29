from PIL import Image
import sys

im = Image.open(sys.argv[1]).convert('RGB')
W, H = im.size
px = im.load()

def lum(p): return (p[0] + p[1] + p[2]) / 3.0
def colored(p): return max(p) - min(p) > 30

def runs_of(flags, minrun, mincount):
    out, in_run, s, cnt = [], False, 0, 0
    for x, f in enumerate(flags):
        if f:
            if not in_run:
                in_run, s, cnt = True, x, 1
            else:
                cnt += 1
        else:
            if in_run and cnt >= mincount:
                out.append((round(s / W, 3), round(x / W, 3)))
            in_run = False
    if in_run and cnt >= mincount:
        out.append((round(s / W, 3), 1.0))
    return out

# white-text columns inside colored blocks (text = bright pixels adjacent to colored pixels)
def text_cols(y0, y1):
    ya, yb = int(y0 * H), int(y1 * H)
    flags = []
    for x in range(W):
        c = 0
        for y in range(ya, yb):
            if min(px[x, y]) > 235:
                hit = False
                for dy in (-3, 0, 3):
                    for dx in (-3, 0, 3):
                        yy = y + dy
                        xx = x + dx
                        if 0 <= yy < H and 0 <= xx < W and colored(px[xx, yy]):
                            hit = True
                            break
                    if hit:
                        break
                if hit:
                    c += 1
        flags.append(c >= 2)
    return runs_of(flags, 2, 2)

print('TOPtext', text_cols(0.16, 0.44))
print('BOTtext', text_cols(0.48, 0.74))

# gray dashed vertical lines
dash = []
for x in range(W):
    c = 0
    for y in range(0, H):
        p = px[x, y]
        if abs(p[0] - p[1]) < 18 and abs(p[1] - p[2]) < 18 and 80 < lum(p) < 220:
            c += 1
    dash.append(c >= 20)
print('DASH', runs_of(dash, 1, 1))

# fill colors of merged block runs (sample mid-x, band mid-y)
for name, xs, y in [('TOP', [(0.151, 0.475), (0.541, 0.738)], 0.30),
                    ('BOT', [(0.215, 0.343), (0.41, 0.607), (0.672, 0.871)], 0.60)]:
    for a, b in xs:
        print(name, (a, b), px[int((a + b) / 2 * W), int(y * H)])