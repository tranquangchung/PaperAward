import pymupdf

doc = pymupdf.open(".cache/rumor-treernn-acl2018.pdf")
for pno in range(doc.page_count):
    page = doc[pno]
    for tag in ["Figure 1:", "Figure 2:", "Figure 3:", "Figure 4:", "Figure 5:"]:
        hits = page.search_for(tag)
        for h in hits:
            print(pno, tag, [round(v, 1) for v in h])
    if pno in (1, 2, 3, 6):
        print("page", pno, "rect", page.rect)