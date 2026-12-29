import numpy as np
from PIL import Image

img = Image.open("/tmp/unified-decentralized-sgd_full.png")
w, h = img.size
print("size", w, h)
arr = np.array(img.convert("L"))
nonwhite = (arr < 245).mean(axis=1)
last = int(np.max(np.where(nonwhite > 0.005)[0])) + 40 if (nonwhite > 0.005).any() else h
last = min(last, h)
print("content ends at", last)

band_h, overlap = 2600, 120
y = 0
i = 0
while y < last:
    y2 = min(y + band_h, last)
    img.crop((0, y, w, y2)).save(f"/tmp/unified-dsgd_band{i:02d}.png")
    print("band", i, y, y2)
    if y2 >= last:
        break
    y = y2 - overlap
    i += 1