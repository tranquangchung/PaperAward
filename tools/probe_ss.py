from PIL import Image
im = Image.open('assets/figs/soundstream-2107.03312/fig2_overview.png').convert('RGB')
W, H = im.size
px = im.load()

def bbox(x0, x1, y0, y1, thr=200):
    xs, ys = [], []
    for y in range(int(y0*H), int(y1*H)):
        for x in range(int(x0*W), int(x1*W)):
            r, g, b = px[x, y]
            if r < thr or g < thr or b < thr:
                xs.append(x); ys.append(y)
    if not xs:
        return None
    return (round(min(xs)/W, 4), round(min(ys)/H, 4), round(max(xs)/W, 4), round(max(ys)/H, 4))

bands = {
 'encoder_lbl': (0.10, 0.24, 0.26, 0.37),
 'raw_wave':    (0.03, 0.20, 0.30, 0.72),
 'enc_trap':    (0.19, 0.30, 0.30, 0.75),
 'dec_trap':    (0.30, 0.385, 0.28, 0.75),
 'decoder_lbl': (0.34, 0.47, 0.26, 0.37),
 'qstrip':      (0.20, 0.39, 0.13, 0.305),
 'nq':          (0.29, 0.38, 0.05, 0.175),
 'denoise':     (0.20, 0.34, 0.57, 0.77),
 'orange_wave': (0.385, 0.57, 0.26, 0.72),
 'discrim':     (0.42, 0.615, 0.54, 0.96),
 'inference_t': (0.60, 0.74, 0.09, 0.24),
 'transm_t':    (0.70, 0.85, 0.13, 0.235),
 'transm_box':  (0.60, 0.84, 0.19, 0.575),
 'bitstream':   (0.63, 0.75, 0.55, 0.73),
 'receiver_t':  (0.86, 1.0, 0.50, 0.62),
 'rec_box':     (0.77, 1.0, 0.57, 0.94),
}
for k, v in bands.items():
    print(k, bbox(*v))