#!/usr/bin/env python3
"""Split a tall page screenshot into chunks and report where content ends.

Usage: python3 tools/split_shot.py <png> [chunk=1800] [step=10]
Finds the last row with non-background pixels (fine steps so thin text
rows are not missed), then writes chunk images to /tmp/split_<i>.png.
"""
import sys
from PIL import Image

path = sys.argv[1]
chunk = int(sys.argv[2]) if len(sys.argv) > 2 else 1800
step = int(sys.argv[3]) if len(sys.argv) > 3 else 10

im = Image.open(path).convert('RGB')
w, h = im.size
px = im.load()

# Background is the page bg; sample the top-right corner area as reference.
bg = px[w - 5, 5]

def row_has_content(y):
    for x in range(0, w, 8):
        r, g, b = px[x, y]
        if abs(r - bg[0]) > 12 or abs(g - bg[1]) > 12 or abs(b - bg[2]) > 12:
            return True
    return False

end = 0
y = h - 1
# scan upward in fine steps from the bottom
while y >= 0:
    if row_has_content(y):
        end = y
        break
    y -= step
# refine: walk down from end-step to catch the exact last content row
for yy in range(max(0, end - step), h):
    if row_has_content(yy):
        end = yy

print('size=%dx%d bg=%s content_end=%d' % (w, h, bg, end))
n = 0
top = 0
while top <= end:
    bot = min(top + chunk, h)
    im.crop((0, top, w, bot)).save('/tmp/split_%d.png' % n)
    print('chunk %d: %d-%d' % (n, top, bot))
    n += 1
    top = bot