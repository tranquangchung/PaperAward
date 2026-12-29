import sys
from PIL import Image

src = sys.argv[1]
box = tuple(int(v) for v in sys.argv[2:6])
out = sys.argv[6]
im = Image.open(src).crop(box)
im.save(out)
print(out, im.size)