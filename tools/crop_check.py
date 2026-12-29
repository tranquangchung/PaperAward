import sys
import pymupdf

# usage: python3 tools/crop_check.py <pdf> <page_1based> <clipL,T,R,B> <png>
pdf_path, page_no = sys.argv[1], int(sys.argv[2])
clip = [float(v) for v in sys.argv[3].split(",")]
png_path = sys.argv[4]
doc = pymupdf.open(pdf_path)
page = doc[page_no - 1]
w_pt = clip[2] - clip[0]
target = pymupdf.Pixmap(png_path)
z = target.width / w_pt
rect = pymupdf.Rect(*clip)
pix = page.get_pixmap(matrix=pymupdf.Matrix(z, z), clip=rect)
print("render", pix.width, pix.height, "file", target.width, target.height)
if abs(pix.width - target.width) > 2 or abs(pix.height - target.height) > 2:
    print("SIZE MISMATCH")
    sys.exit(0)
W, H = min(pix.width, target.width), min(pix.height, target.height)
na, nb = pix.n, target.n
best = None
for dy in (-1, 0, 1):
    for dx in (-1, 0, 1):
        diff = tot = 0
        for y in range(max(0, -dy), H, 7):
            row_a = (y) * pix.width * na
            row_b = (y + dy) * target.width * nb
            for x in range(max(0, -dx), W, 7):
                ia = row_a + (x + dx) * na
                ib = row_b + (x) * nb
                if ia + na > len(pix.samples) or ib + nb > len(target.samples):
                    continue
                tot += 1
                if pix.samples[ia] != target.samples[ib] or (na > 2 and pix.samples[ia + 1] != target.samples[ib + 1]):
                    diff += 1
        r = diff / max(tot, 1)
        if best is None or r < best[0]:
            best = (r, dx, dy, tot)
print("best diff ratio", round(best[0], 4), "shift", best[1], best[2], "sampled", best[3])