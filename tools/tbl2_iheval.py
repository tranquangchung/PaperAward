import fitz, sys
doc = fitz.open(".cache/2502-08745.pdf")
for pno in range(len(doc)):
    page = doc[pno]
    words = page.get_text("words")  # x0,y0,x1,y1,word
    hits = [w for w in words if w[4] in ("41.0", "55.4", "12.3", "16.1")]
    if not hits:
        continue
    print("PAGE", pno)
    ys = [w[1] for w in hits]
    y0, y1 = min(ys) - 60, max(ys) + 10
    region = [w for w in words if y0 <= w[1] <= y1]
    # cluster by y
    region.sort(key=lambda w: (round(w[1], 0), w[0]))
    lines, cur, cy = [], [], None
    for w in region:
        if cy is None or abs(w[1] - cy) <= 3:
            cur.append(w); cy = w[1] if cy is None else cy
        else:
            lines.append(cur); cur = [w]; cy = w[1]
    if cur: lines.append(cur)
    for ln in lines:
        ln.sort(key=lambda w: w[0])
        print(" | ".join(f"{w[4]}@{int(w[0])}" for w in ln))
    break