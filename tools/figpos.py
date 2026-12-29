import sys, re, pymupdf
doc = pymupdf.open(sys.argv[1])
want = set(int(a) for a in sys.argv[2:])
for pno in range(len(doc)):
    p = doc[pno]
    for f in (f"Figure {n}" for n in want):
        for r in p.search_for(f + "."):
            print(f"p{pno+1} rect [{r.x0:.0f},{r.y0:.0f},{r.x1:.0f},{r.y1:.0f}] {f}")