import sys
from PIL import Image

im = Image.open(sys.argv[1]).convert("RGB")
w, h = im.size
px = im.load()
print("size", w, h)

def bbox(x0f, y0f, x1f, y1f, pred):
    x0, y0, x1, y1 = int(x0f*w), int(y0f*h), int(x1f*w), int(y1f*h)
    mnx, mny, mxx, mxy = w, h, 0, 0
    for y in range(y0, y1):
        for x in range(x0, x1):
            r, g, b = px[x, y]
            if pred(r, g, b):
                if x < mnx: mnx = x
                if x > mxx: mxx = x
                if y < mny: mny = y
                if y > mxy: mxy = y
    if mxx == 0:
        return None
    return [round(mnx/w,3), round(mny/h,3), round((mxx+1)/w,3), round((mxy+1)/h,3)]

teal   = lambda r,g,b: g>110 and b>110 and r<80 and g>r+50
red    = lambda r,g,b: r>90 and r<180 and g<60 and b<60
orange = lambda r,g,b: r>200 and 120<g<190 and b<60
nonwh  = lambda r,g,b: not (r>245 and g>245 and b>245)
dark   = lambda r,g,b: r<128 and g<128 and b<128
bluish = lambda r,g,b: b>200 and b>r+15 and g>=r+5
grayish = lambda r,g,b: abs(r-g)<25 and abs(g-b)<25 and r<235

# teal dots row (text)
print("teal dots ", bbox(0.10,0.50,0.21,0.75, teal))
# "Text" label
print("Text lbl  ", bbox(0.12,0.80,0.22,0.92, dark))
# S1 blue box
print("S1 box    ", bbox(0.215,0.44,0.41,0.85, bluish))
# semantic dark-red dots
print("sem dots  ", bbox(0.41,0.50,0.50,0.75, red))
# "Semantic tokens" label
print("sem lbl   ", bbox(0.37,0.80,0.53,0.92, dark))
# S2 blue box
print("S2 box    ", bbox(0.51,0.44,0.705,0.85, bluish))
# orange dots
print("orc dots  ", bbox(0.71,0.50,0.81,0.75, orange))
# "Acoustic tokens" label
print("ac lbl    ", bbox(0.70,0.80,0.86,0.92, dark))
# waveform
print("waveform  ", bbox(0.82,0.45,0.93,0.80, nonwh))
# left brace + reading text (top-left)
print("read txt  ", bbox(0.10,0.02,0.50,0.12, dark))
print("pretr txt ", bbox(0.10,0.13,0.50,0.24, dark))
# right brace + speaking text
print("spk txt   ", bbox(0.52,0.02,0.90,0.24, grayish))
# arrows row: scan whole middle band for non-white minus known -> just check arrow between text and S1
print("arrow1    ", bbox(0.20,0.55,0.245,0.70, dark))
print("arrow2    ", bbox(0.39,0.55,0.43,0.70, dark))
print("arrow3    ", bbox(0.50,0.55,0.535,0.70, dark))
print("arrow4    ", bbox(0.695,0.55,0.73,0.70, dark))
print("arrow5    ", bbox(0.80,0.55,0.835,0.70, dark))