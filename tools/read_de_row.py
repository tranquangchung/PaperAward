import sys
import pymupdf

doc = pymupdf.open(sys.argv[1])
for pno in range(len(doc)):
    page = doc[pno]
    words = page.get_text("words")  # x0,y0,x1,y1,word,block,line,word_no
    # find the row where 'de' appears near Table 3 numbers
    rows = {}
    for w in words:
        key = round(w[1], 0)
        rows.setdefault(key, []).append(w)
    for y in sorted(rows):
        line = rows[y]
        texts = [t[4] for t in sorted(line, key=lambda t: t[0])]
        joined = " ".join(texts)
        if "43.7" in joined or "43.6" in joined:
            print(pno + 1, y, joined)