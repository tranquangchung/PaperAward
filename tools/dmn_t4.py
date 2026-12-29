import fitz
d = fitz.open('/data/tranquangchung/workspace/My_App/PaperAward/.cache/dmn-icml2015/paper.pdf')
for pno in range(len(d)):
    txt = d[pno].get_text()
    if 'across tasks' in txt and 'sentiment' in txt:
        words = d[pno].get_text('words')  # x0,y0,x1,y1,word
        rows = {}
        for w in words:
            y = round(w[1], 0)
            rows.setdefault(y, []).append((w[0], w[4]))
        started = False
        for y in sorted(rows):
            line = ' '.join(t for _, t in sorted(rows[y]))
            if 'Max' in line and 'passes' in line:
                started = True
            if started:
                print(f'{y:6.0f} | ' + ' ; '.join(f'{x:5.0f}:{t}' for x, t in sorted(rows[y])))
            if started and 'Table 4' in line:
                break
        break