#!/usr/bin/env python3
import sys
from pypdf import PdfReader
r = PdfReader('.cache/1406.6247.pdf')
txt = '\n'.join((p.extract_text() or '') for p in r.pages)
open('.cache/1406.6247.txt', 'w', encoding='utf-8').write(txt)
print('pages:', len(r.pages), 'chars:', len(txt))