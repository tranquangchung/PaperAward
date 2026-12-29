"""Print bounding boxes of colored-text spans in a figure PNG, as fractions.

Usage: python3 tools/fig_color_spans.py <figure.png>
Each line: <color> <x0> <y0> <x1> <y1>  (fractions 0..1 of image size)
"""
import sys

from PIL import Image


def spans(path, gap_y=6, gap_x=14):
    im = Image.open(path).convert("RGB")
    W, H = im.size
    px = im.load()
    cats = {"red": [], "green": [], "blue": []}
    for y in range(0, H, 2):
        for x in range(0, W, 2):
            r, g, b = px[x, y]
            if r > 100 and r > g + 40 and r > b + 40:
                cats["red"].append((x, y))
            elif g > 80 and g > r + 30 and g > b + 15:
                cats["green"].append((x, y))
            elif b > 100 and b > r + 40 and b > g + 30:
                cats["blue"].append((x, y))
    out = []
    for color, pts in cats.items():
        if not pts:
            continue
        pts.sort(key=lambda p: p[1])
        lines, cur = [], [pts[0]]
        for p in pts[1:]:
            if p[1] - cur[-1][1] <= gap_y:
                cur.append(p)
            else:
                lines.append(cur)
                cur = [p]
        lines.append(cur)
        for ln in lines:
            xs = sorted(set(p[0] for p in ln))
            segs, start, prev = [], xs[0], xs[0]
            for x in xs[1:]:
                if x - prev > gap_x:
                    segs.append((start, prev))
                    start = x
                prev = x
            segs.append((start, prev))
            y0, y1 = min(p[1] for p in ln), max(p[1] for p in ln)
            for x0, x1 in segs:
                if x1 - x0 < 8:
                    continue
                out.append((color, x0 / W, y0 / H, x1 / W, y1 / H))
    return out


if __name__ == "__main__":
    for color, x0, y0, x1, y1 in spans(sys.argv[1]):
        print("%s %.3f %.3f %.3f %.3f" % (color, x0, y0, x1, y1))