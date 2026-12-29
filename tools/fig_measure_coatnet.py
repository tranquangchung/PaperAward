import numpy as np
from PIL import Image
im = np.array(Image.open("assets/figs/coatnet-neurips2021/fig2_flops_scaling.png").convert("RGB")).astype(int)
r,g,b = im[...,0],im[...,1],im[...,2]
pur = (np.abs(r-b)<50)&(r>100)&(r<200)&(g<70)&(r-g>60)
ys,xs = np.where(pur)
print("purple2:", len(xs), "x",xs.min(),xs.max(),"y",ys.min(),ys.max())
# orange DeiT dashed
org = (r>230)&(g>140)&(g<210)&(b<60)
ys,xs = np.where(org)
print("orange:", len(xs), "x",xs.min(),xs.max(),"y",ys.min(),ys.max())
# green SwinTFM
grn = (g>90)&(r<90)&(b<90)&(g-r>40)&(g-b>40)
ys,xs = np.where(grn)
print("green:", len(xs), "x",xs.min(),xs.max(),"y",ys.min(),ys.max())
# magenta CaiT
mag = (r>170)&(b>170)&(g<110)
ys,xs = np.where(mag)
print("magenta:", len(xs), "x",xs.min(),xs.max(),"y",ys.min(),ys.max())
# navy ConViT (0,0,128)
nav = (r<60)&(g<60)&(b>100)&(b<200)
ys,xs = np.where(nav)
print("navy:", len(xs), "x",xs.min(),xs.max(),"y",ys.min(),ys.max())
# cyan
cy = (g>150)&(b>150)&(r<120)
ys,xs = np.where(cy)
print("cyan:", len(xs), "x",xs.min(),xs.max(),"y",ys.min(),ys.max())
# red
red = (r>180)&(g<90)&(b<90)
ys,xs = np.where(red)
print("red:", len(xs), "x",xs.min(),xs.max(),"y",ys.min(),ys.max())