import sys, pymupdf
doc = pymupdf.open(sys.argv[1])
pno = int(sys.argv[2]) - 1
p = doc[pno]
print("page rect:", p.rect)
for img in p.get_images(full=True):
    for r in p.get_image_rects(img[0]):
        print(f"image xref={img[0]} [{r.x0:.0f},{r.y0:.0f},{r.x1:.0f},{r.y1:.0f}]")
import collections
buckets = collections.defaultdict(lambda: [1e9, 1e9, -1e9, -1e9])
for d in p.get_drawings():
    r = d["rect"]
    b = buckets[(int(r.y0 // 100), int(r.x0 // 150))]
    b[0] = min(b[0], r.x0); b[1] = min(b[1], r.y0)
    b[2] = max(b[2], r.x1); b[3] = max(b[3], r.y1)
for k, v in sorted(buckets.items()):
    if v[2] - v[0] > 40 and v[3] - v[1] > 20:
        print(f"draw [{v[0]:.0f},{v[1]:.0f},{v[2]:.0f},{v[3]:.0f}]")