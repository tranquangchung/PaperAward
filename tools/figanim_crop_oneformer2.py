from PIL import Image

base = ".cache/figanim/oneformer-cvpr2023/"
img4 = Image.open(base + "step4.png")
W, H = img4.size

def crop(img, x0, y0, x1, y1, out, zoom=2):
    box = (int(x0*W), int(y0*H), int(x1*W), int(y1*H))
    c = img.crop(box)
    c = c.resize((c.width*zoom, c.height*zoom), Image.LANCZOS)
    c.save(out)
    print(out, c.size, "x_g=%.4f+px*%.6f" % (x0, (x1-x0)/c.width), "y_g=%.4f+px*%.6f" % (y0, (y1-y0)/c.height))

# step4 right edge around Q_text label
crop(img4, 0.16, 0.60, 0.28, 0.74, base + "c4a.png")
# step5 left edge around Qtask
crop(img4, 0.25, 0.58, 0.34, 0.76, base + "c5a.png")