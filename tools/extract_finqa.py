"""Extract text from .cache/2109.00122.pdf -> .cache/2109.00122.txt"""
from pypdf import PdfReader

r = PdfReader('.cache/2109.00122.pdf')
parts = []
for p in r.pages:
    parts.append(p.extract_text() or '')
txt = '\n'.join(parts)
open('.cache/2109.00122.txt', 'w').write(txt)
print('pages:', len(r.pages), 'chars:', len(txt))