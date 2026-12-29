from PIL import Image
src = Image.open('assets/figs/concept-bottleneck-models-icml2020/teaser.png')
im = Image.new('RGB', src.size, (255, 255, 255))
src = src.convert('RGBA')
im.paste(src, mask=src.split()[-1])
W, H = im.size
px = im.load()

def ext(pred, x0, x1, y0, y1):
    xs, ys = [], []
    for y in range(y0, y1):
        for x in range(x0, x1):
            if pred(px[x, y]):
                xs.append(x); ys.append(y)
    if not xs: return None
    return (min(xs), min(ys), max(xs), max(ys), len(xs))

dark = lambda p: p[0] < 150 and p[1] < 150 and p[2] < 150
green = lambda p: p[1] > 110 and p[0] < 130 and p[2] < 130 and p[1] - p[0] > 30
blue = lambda p: p[2] > 140 and p[2] - p[0] > 50 and p[2] - p[1] > 30

print("green top panel:", ext(green, 330, 700, 40, 370))
print("green bot panel:", ext(green, 330, 700, 370, 689))
print("blue top box:", ext(blue, 560, 806, 120, 260))
print("blue bot box:", ext(blue, 560, 806, 440, 600))
print("top concept texts wide:", ext(dark, 466, 780, 92, 310))
print("narrow joint space:", ext(dark, 466, 780, 260, 310))
print("CNN top wide:", ext(dark, 318, 460, 120, 300))
print("CNN bot wide:", ext(dark, 318, 460, 440, 640))
print("arrow top (dark, x 320-470, y 185-215):", ext(dark, 320, 475, 185, 215))
print("arrow bot:", ext(dark, 320, 475, 505, 545))
print("regressor arrow:", ext(dark, 462, 620, 170, 220))
print("bot concept texts wide:", ext(dark, 466, 780, 410, 640))
print("photo top x:", ext(dark, 0, 340, 40, 370, ) if False else ext(lambda p: True, 0, 1, 47, 48))
# photo edges: check col 0 and row 47
col = [y for y in range(30, 380) if px[2, y][0] < 230]
print("xray col2 dark ys:", (min(col), max(col)) if col else None)
col = [y for y in range(370, H) if px[2, y][0] < 230]
print("bird col2 dark ys:", (min(col), max(col)) if col else None)
row = [x for x in range(0, 400) if px[x, 200][0] < 230]
print("xray row200 xs:", (min(row), max(row)) if row else None)
row = [x for x in range(0, 400) if px[x, 550][0] < 230]
print("bird row550 xs:", (min(row), max(row)) if row else None)