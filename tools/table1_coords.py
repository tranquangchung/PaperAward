import fitz, sys
doc = fitz.open(sys.argv[1])
page = doc[6]
words = page.get_text("words")
ys = {}
for x0, y0, x1, y1, w, *_ in words:
    ys.setdefault(round(y0), []).append((x0, w))
for y in sorted(ys):
    if 85 <= y <= 170:
        print(f"y={y}: " + " | ".join(f"x={x:.0f}:{w}" for x, w in sorted(ys[y])))