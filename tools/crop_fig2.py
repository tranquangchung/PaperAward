"""Crop+upscale panels of federatedgpt fig2.png for visual verification. One-off review helper."""
import sys
from PIL import Image

src, out0, out3 = sys.argv[1], sys.argv[2], sys.argv[3]
im = Image.open(src)
W, H = im.size
print("size", W, H)
# top row of 10 client panels: two rows of 5; panel grid approx x: 5 cols, y: 2 rows over top 36% of image
top = int(H * 0.36)
colw = W // 5
for (c, out) in ((0, out0), (3, out3)):
    box = (c * colw, 0, (c + 1) * colw, top // 2 + 10)
    crop = im.crop(box).resize(((box[2] - box[0]) * 4, (box[3] - box[1]) * 4), Image.LANCZOS)
    crop.save(out)
    print("saved", out, crop.size)