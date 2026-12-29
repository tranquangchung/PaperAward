from PIL import Image
im = Image.open(".cache/figanim/oneformer-cvpr2023/step7.png")
W, H = im.size
# bottom-right corner region of the box: x 0.44-0.73, y 0.44-0.58
x0, x1 = int(0.44 * W), int(0.73 * W)
y0, y1 = int(0.44 * H), int(0.58 * H)
c = im.crop((x0, y0, x1, y1)).resize(((x1 - x0) * 3, (y1 - y0) * 3), Image.LANCZOS)
c.save(".cache/figanim/oneformer-cvpr2023/c7a.png")
print("saved", c.size, "x_g=0.44+px*%.6f y_g=0.44+py*%.6f" % (0.29 / ((x1 - x0) * 3), 0.14 / ((y1 - y0) * 3)))