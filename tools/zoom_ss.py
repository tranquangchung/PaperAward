import sys
from PIL import Image, ImageDraw
im = Image.open('assets/figs/soundstream-2107.03312/fig2_overview.png').convert('RGB')
W, H = im.size
x0f, x1f, y0f, y1f = [float(v) for v in sys.argv[1:5]]
out = sys.argv[5]
crop = im.crop((int(x0f*W), int(y0f*H), int(x1f*W), int(y1f*H)))
sc = 2
crop = crop.resize((crop.width*sc, crop.height*sc), Image.LANCZOS)
d = ImageDraw.Draw(crop)
gx = (int(x0f*100)//1+1)*0.01
x = int(x0f*100)
import math
start = math.ceil(x0f/0.01)
while start*0.01 <= x1f:
    px = int((start*0.01 - x0f)*W)*sc
    col = (255,0,0) if start % 5 == 0 else (100,100,255)
    d.line([(px,0),(px,crop.height)], fill=col, width=1)
    start += 1
start = math.ceil(y0f/0.01)
while start*0.01 <= y1f:
    py = int((start*0.01 - y0f)*H)*sc
    col = (255,0,0) if start % 5 == 0 else (100,100,255)
    d.line([(0,py),(crop.width,py)], fill=col, width=1)
    start += 1
crop.save(out)
print(out, crop.size)