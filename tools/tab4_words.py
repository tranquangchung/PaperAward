import sys
import fitz

path = sys.argv[1]
needle = sys.argv[2]
lo = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0
hi = float(sys.argv[4]) if len(sys.argv) > 4 else 0.0

doc = fitz.open(path)
for pno in range(doc.page_count):
    page = doc[pno]
    text = page.get_text()
    if needle in text:
        words = page.get_text("words")
        rows = {}
        for x0, y0, x1, y1, w, *_ in words:
            key = round(y0 / 3.0)
            rows.setdefault(key, []).append((x0, w))
        for key in sorted(rows):
            line = " ".join(w for _, w in sorted(rows[key]))
            if lo and not (lo <= key * 3.0 <= hi):
                continue
            print(f"{key*3.0:6.0f} | {line}")
        break