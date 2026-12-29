import sys
from pypdf import PdfReader

r = PdfReader('.cache/2601.08430.pdf')
parts = []
for i, p in enumerate(r.pages):
    t = p.extract_text() or ''
    parts.append(f'\n===PAGE {i+1}===\n' + t)
out = ''.join(parts)
open('.cache/2601.08430.txt', 'w').write(out)
print('pages:', len(r.pages), 'chars:', len(out))