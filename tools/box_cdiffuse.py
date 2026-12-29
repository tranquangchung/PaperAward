from PIL import Image
im = Image.open('assets/figs/cdiffuse-icassp2022/fig1.png').convert('RGB')
w, h = im.size
px = im.load()

def bbox(x0, y0, x1, y1, pred):
    minx, miny, maxx, maxy = w, h, 0, 0
    X0, X1 = int(x0 * w), int(x1 * w)
    Y0, Y1 = int(y0 * h), int(y1 * h)
    for y in range(Y0, Y1):
        for x in range(X0, X1):
            r, g, b = px[x, y]
            if pred(r, g, b):
                if x < minx: minx = x
                if x > maxx: maxx = x
                if y < miny: miny = y
                if y > maxy: maxy = y
    if maxx == 0:
        return None
    return [round(minx / w, 3), round(miny / h, 3), round((maxx + 1) / w, 3), round((maxy + 1) / h, 3)]

dark = lambda r, g, b: r < 128 and g < 128 and b < 128
blue = lambda r, g, b: b > r + 40 and b > g + 25 and b < 225
ink = lambda r, g, b: not (r > 245 and g > 245 and b > 245)

regions = [
    ('cleanbox', 0.00, 0.24, 0.22, 0.68, ink),
    ('midbox', 0.27, 0.12, 0.51, 0.78, ink),
    ('rightbox', 0.57, 0.12, 0.80, 0.78, ink),
    ('loss_text', 0.755, 0.32, 0.82, 0.42, dark),
    ('eq_target', 0.815, 0.28, 1.00, 0.44, ink),
    ('comb_noise', 0.76, 0.42, 1.00, 0.63, ink),
    ('fwd_arrows1', 0.185, 0.32, 0.30, 0.44, ink),
    ('rev_arrows1', 0.185, 0.44, 0.30, 0.55, ink),
    ('fwd_arrows2', 0.475, 0.32, 0.605, 0.44, ink),
    ('rev_arrows2', 0.475, 0.44, 0.605, 0.55, ink),
    ('title_top', 0.20, 0.00, 0.80, 0.15, dark),
    ('title_bot', 0.20, 0.82, 0.90, 1.00, dark),
    ('lbl_x0', 0.04, 0.74, 0.17, 0.92, blue),
    ('lbl_xt', 0.32, 0.74, 0.47, 0.92, blue),
    ('lbl_xT', 0.59, 0.74, 0.74, 0.92, blue),
]
for name, *args in regions:
    print(name, bbox(*args))