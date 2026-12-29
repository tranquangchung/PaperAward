import pymupdf

d = pymupdf.open('.cache/pdfs/1602.04433.pdf')
for pno in range(len(d)):
    p = d[pno]
    for b in p.get_text('blocks'):
        x0, y0, x1, y1, text = b[0], b[1], b[2], b[3], b[4].replace('\n', ' ')[:90]
        if 'Figure' in text and 'Caption' not in text:
            print(f'p{pno} CAP y{y0:.0f}-{y1:.0f} x{x0:.0f}: {text}')
    # images
    for img in p.get_images(full=True):
        for r in p.get_image_rects(img[0]):
            print(f'p{pno} IMG x{r.x0:.0f}-{r.x1:.0f} y{r.y0:.0f}-{r.y1:.0f}')
    # drawings density rows
    for dr in p.get_drawings():
        r = dr['rect']
        if r.width > 50 and r.height > 30:
            print(f'p{pno} DRW x{r.x0:.0f}-{r.x1:.0f} y{r.y0:.0f}-{r.y1:.0f}')