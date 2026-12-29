import pymupdf

doc = pymupdf.open('.cache/pdfs/1806.10758.pdf')
for pno in (2, 3, 7):
    page = doc[pno]
    print(f'=== page {pno + 1} rect={page.rect} ===')
    for b in page.get_text('blocks'):
        x0, y0, x1, y1, text = b[0], b[1], b[2], b[3], b[4]
        t = ' '.join(text.split())[:90]
        print(f'({x0:.0f},{y0:.0f})-({x1:.0f},{y1:.0f}) {t}')