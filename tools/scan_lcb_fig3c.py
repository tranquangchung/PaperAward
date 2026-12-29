from PIL import Image
im = Image.open('assets/figs/livecodebench-iclr2025/fig3.png').convert('RGB')
W, H = im.size
px = im.load()

def is_gray(c):
    r, g, b = c
    return 100 < r < 210 and abs(r - g) < 30 and abs(g - b) < 30

def vert_runs(pred, minlen):
    out = []
    for x in range(W):
        run = 0; start = 0
        for y in range(H + 1):
            if y < H and pred(px[x, y]):
                if run == 0: start = y
                run += 1
            else:
                if run >= minlen: out.append((x, start, y))
                run = 0
    return out

def horiz_runs(pred, minlen):
    out = []
    for y in range(H):
        run = 0; start = 0
        for x in range(W + 1):
            if x < W and pred(px[x, y]):
                if run == 0: start = x
                run += 1
            else:
                if run >= minlen: out.append((y, start, x))
                run = 0
    return out

vr = vert_runs(is_gray, 100)
print('gray v (x, y0, y1):')
for v in vr: print(v, [round(v[0]/W,3), round(v[1]/H,3), round(v[2]/H,3)])
hr = horiz_runs(is_gray, 100)
print('gray h (y, x0, x1):')
for h in hr: print(h, [round(h[0]/H,3), round(h[1]/W,3), round(h[2]/W,3)])