import sys
from pypdf import PdfReader

r = PdfReader(sys.argv[1])
page = r.pages[int(sys.argv[2])]  # 0-based
items = []

def visit(text, cm, tm, fd, fs):
    t = text.strip()
    if t:
        items.append((round(tm[5], 1), round(tm[4], 1), t))

page.extract_text(visitor_text=visit)
items.sort(key=lambda it: (-it[0], it[1]))
# group into rows by y
rows = []
cur_y = None
for y, x, t in items:
    if cur_y is None or abs(y - cur_y) > 2:
        rows.append((y, []))
        cur_y = y
    rows[-1][1].append((x, t))
for y, cells in rows:
    cells.sort()
    print(y, " ".join(t for _, t in cells))