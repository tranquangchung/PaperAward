import sys
import fitz

path, pno, start_key, end_key = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]
doc = fitz.open(path)
words = doc[pno].get_text('words')
rows = {}
for w in words:
    key = round(w[1] / 4)
    rows.setdefault(key, []).append(w)
started = False
for key in sorted(rows):
    line = sorted(rows[key], key=lambda w: w[0])
    s = ' '.join(w[4] for w in line)
    if start_key in s:
        started = True
    if started:
        print(key, ' | '.join('%s@%d' % (w[4], round(w[0])) for w in line))
    if started and end_key in s:
        break