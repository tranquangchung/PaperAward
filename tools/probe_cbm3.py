from PIL import Image
src = Image.open('assets/figs/concept-bottleneck-models-icml2020/teaser.png')
im = Image.new('RGB', src.size, (255, 255, 255))
src = src.convert('RGBA')
im.paste(src, mask=src.split()[-1])
W, H = im.size
px = im.load()

def dark(p): return p[0] < 150 and p[1] < 150 and p[2] < 150

def ext(x0, x1, y0, y1):
    xs, ys = [], []
    for y in range(y0, y1):
        for x in range(x0, x1):
            if dark(px[x, y]):
                xs.append(x); ys.append(y)
    if not xs: return None
    return (min(xs), min(ys), max(xs), max(ys), len(xs))

# row-profile of dark pixel counts to separate text lines from arrow shaft
def rowprof(x0, x1, y0, y1):
    for y in range(y0, y1):
        n = sum(1 for x in range(x0, x1) if dark(px[x, y]))
        if n: print(y, n)

print("== CNN top region (x 322-410, y 150-260)")
print(ext(322, 410, 150, 260))
print("== CNN bot region (x 322-410, y 480-580)")
print(ext(322, 410, 480, 580))
print("== CNN top col-profile x 322-412, y 180-230")
print("cols:", [(x, sum(1 for y in range(180, 230) if dark(px[x, y]))) for x in range(322, 412, 4) if sum(1 for y in range(180, 230) if dark(px[x, y]))])
print("== regressor band rowprof x 462-612, y 170-225")
rowprof(462, 612, 170, 225)
print("== regressor text only (y 176-200):", ext(462, 612, 176, 200))
print("== regressor arrow only (y 200-215):", ext(462, 612, 200, 215))
print("== classifier text only (y 502-526):", ext(462, 612, 502, 526))
print("== classifier arrow (y 526-542):", ext(462, 612, 526, 542))
print("== ellipsis top (x 462-560, y 180-240):", ext(462, 560, 180, 240))
print("== sclerosis+bone spurs (y 95-168):", ext(462, 660, 95, 168))
print("== narrow joint space (y 262-295):", ext(462, 660, 262, 295))
print("== wing color (y 422-455):", ext(462, 660, 422, 455))
print("== undertail color (y 455-490):", ext(462, 660, 455, 490))
print("== beak length (y 585-620):", ext(462, 660, 585, 620))
print("== blue box text top:", ext(616, 792, 175, 240))
print("== bird species text:", ext(616, 792, 504, 568))