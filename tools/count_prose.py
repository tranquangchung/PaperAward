#!/usr/bin/env python3
"""Count prose words in an article markdown file (v3 rule: 400-600 words).
Strips $$...$$ blocks, ```code``` blocks, table lines (| ... |), headings,
[[fig:N]] lines, inline $...$, inline `code`, then counts whitespace words.
Usage: python3 tools/count_prose.py file.md"""
import re, sys
s = open(sys.argv[1]).read()
lines = s.split('\n')
out, in_code = [], False
for ln in lines:
    if ln.strip().startswith('```'):
        in_code = not in_code
        continue
    if in_code:
        continue
    if ln.strip().startswith('|'):
        continue
    if ln.strip().startswith('#'):
        continue
    if re.fullmatch(r'\s*\[\[fig:\d+\]\]\s*', ln):
        continue
    out.append(ln)
s = '\n'.join(out)
s = re.sub(r'\$\$.*?\$\$', ' ', s, flags=re.S)
s = re.sub(r'\$[^$\n]+?\$', ' ', s)
s = re.sub(r'`[^`]*`', ' ', s)
words = re.findall(r"[A-Za-z0-9][A-Za-z0-9'\-]*", s)
n = len(words)
print(f'{sys.argv[1]}: prose words = {n}')
print('OK (400-600)' if 400 <= n <= 600 else 'OUT OF RANGE')