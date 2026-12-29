import sys
from pypdf import PdfReader

path, page_no = sys.argv[1], int(sys.argv[2])
reader = PdfReader(path)
page = reader.pages[page_no - 1]
spans = []


def visitor(text, cm, tm, font_dict, font_size):
    t = text.strip()
    if t:
        spans.append((round(tm[5], 1), round(tm[4], 1), t))


page.extract_text(visitor_text=visitor)
spans.sort(key=lambda s: (-s[0], s[1]))
for y, x, t in spans:
    print(f"{y:8.1f} {x:8.1f} {t}")