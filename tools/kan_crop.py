from PIL import Image
import sys

for i in range(1, 6):
    im = Image.open(f"/tmp/kan_s{i}.png")
    w, h = im.size
    # animation SVG region: below header block, above lower content
    box = (int(w * 0.24), int(h * 0.32), int(w * 0.98), int(h * 0.74))
    im.crop(box).save(f"/tmp/kan_c{i}.png")
    print(i, im.size, box)