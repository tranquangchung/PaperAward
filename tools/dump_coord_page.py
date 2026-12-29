import sys, fitz
pdf, needle = sys.argv[1], sys.argv[2]
doc = fitz.open(pdf)
for pno in range(len(doc)):
    words = doc[pno].get_text("words")
    if not any(needle.lower() in w[4].lower() for w in words):
        continue
    rows = {}
    for x0, y0, x1, y1, w, *_ in words:
        rows.setdefault(round(y0 / 3), []).append((round(x0), w))
    print(f"--- page {pno + 1} ---")
    for y in sorted(rows):
        line = " ".join(f"({x}){w}" for x, w in sorted(rows[y]))
        print(line)