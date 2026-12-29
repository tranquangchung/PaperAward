from PIL import Image
im = Image.open('assets/figs/livecodebench-iclr2025/fig3.png').convert('RGB')
W, H = im.size
px = im.load()

def is_red(c): r, g, b = c; return r > 190 and g < 80 and b < 80
def is_green(c): r, g, b = c; return g > 130 and r < 130 and b < 130
def is_gray(c):
    r, g, b = c
    return 110 < r < 200 and abs(r - g) < 25 and abs(g - b) < 25

def horiz_runs(pred, minlen):
    out = []
    for y in range(H):
        run = 0; start = 0
        for x in range(W):
            if pred(px[x, y]):
                if run == 0: start = x
                run += 1
                if run == minlen: out.append((y, start, x + 1))
            else:
                run = 0
    return out

def vert_runs(pred, minlen):
    out = []
    for x in range(W):
        run = 0; start = 0
        for y in range(H):
            if pred(px[x, y]):
                if run == 0: start = y
                run += 1
                if run == minlen: out.append((x, start, y + 1))
            else:
                run = 0
    return out

for name, pred in [('red', is_red), ('green', is_green), ('gray', is_gray)]:
    hr = horiz_runs(pred, 250)
    # cluster horizontal lines
    print(name, 'h-lines y:', sorted(set((y, a, b) for y, a, b in hr))[:12])
    vr = vert_runs(pred, 120)
    print(name, 'v-lines x:', sorted(set((x, a, b) for x, a, b in vr))[:12])