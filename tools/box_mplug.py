from PIL import Image
im = Image.open('assets/figs/mplug-emnlp2022/fig2.png').convert('RGB')
w, h = im.size
px = im.load()
print('size', w, h)

def bbox(x0, y0, x1, y1, pred):
    mnx, mny = w, h
    mxx, mxy = 0, 0
    for y in range(int(y0 * h), int(y1 * h)):
        for x in range(int(x0 * w), int(x1 * w)):
            r, g, b = px[x, y]
            if pred(r, g, b):
                if x < mnx: mnx = x
                if y < mny: mny = y
                if x + 1 > mxx: mxx = x + 1
                if y + 1 > mxy: mxy = y + 1
    if mxx == 0:
        return None
    return [round(mnx / w, 3), round(mny / h, 3), round(mxx / w, 3), round(mxy / h, 3)]

nw = lambda r, g, b: not (r > 245 and g > 245 and b > 245)
grn = lambda r, g, b: g > r + 15 and g > b + 15 and g < 215
gray = lambda r, g, b: abs(r - g) < 25 and abs(g - b) < 25 and r < 235

print('vis_enc   ', bbox(0.02, 0.885, 0.18, 0.99, nw))
print('txt_enc   ', bbox(0.185, 0.885, 0.335, 0.99, nw))
print('itc       ', bbox(0.13, 0.83, 0.24, 0.905, grn))
print('dots_y    ', bbox(0.035, 0.78, 0.17, 0.845, nw))
print('dots_o    ', bbox(0.185, 0.78, 0.325, 0.845, nw))
print('masklm    ', bbox(0.08, 0.10, 0.19, 0.205, grn))
print('itm       ', bbox(0.185, 0.10, 0.28, 0.205, grn))
print('prefixlm  ', bbox(0.37, 0.15, 0.49, 0.25, grn))
print('conn_blk  ', bbox(0.04, 0.28, 0.335, 0.47, nw))
print('asym_blk  ', bbox(0.16, 0.47, 0.334, 0.80, gray))
print('decoder   ', bbox(0.365, 0.335, 0.538, 0.72, nw))