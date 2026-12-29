import fitz
doc = fitz.open(".cache/2207.01848/paper.pdf")
page = doc[7]
words = page.get_text("words")  # x0,y0,x1,y1,word
hdr = [w for w in words if 80 < w[1] < 100]
row = [w for w in words if w[4] in ("0.934±.0086", "0.934±.0084", "Mean") or w[4].startswith("0.934")]
print("HEADER:")
for w in sorted(hdr, key=lambda w: w[0]):
    print(f"  x={w[0]:6.1f} y={w[1]:5.1f} {w[4]}")
print("ROW y-bands:")
ys = sorted(set(round(w[1], 0) for w in words if w[4].startswith("0.934")))
print("  candidate ys:", ys)
for w in words:
    if w[4].startswith("0.934") or w[4] == "Mean" or w[4] == "AUC":
        print(f"  x={w[0]:6.1f} y={w[1]:5.1f} {w[4]}")