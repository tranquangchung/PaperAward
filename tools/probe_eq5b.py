import sys
from pypdf import PdfReader

reader = PdfReader(sys.argv[1])
page = reader.pages[2]  # page 3

items = []

def visitor(text, cm, tm, font_dict, font_size):
    if text.strip():
        items.append((round(tm[5], 1), round(tm[4], 1), round(font_size, 1), text))

page.extract_text(visitor_text=visitor)

# find the y of the exp( in the right column
band = None
for y, x, fs, t in items:
    if "exp" in t and x > 300:
        band = y
        break
if band is None:
    print("no exp found")
    sys.exit(0)

near = [it for it in items if abs(it[0] - band) < 8 and it[1] > 300]
near.sort(key=lambda it: (-it[0], it[1]))
for y, x, fs, t in near:
    print(f"y={y} x={x} fs={fs} {t!r}")