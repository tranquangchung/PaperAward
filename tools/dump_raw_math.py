#!/usr/bin/env python3
"""Print FULL text of every prose string containing math outside $...$ (find_raw_math truncates context)."""
import json, re, sys
PAT = re.compile(r'(\\(frac|sum|log|exp|sqrt|alpha|beta|theta|sigma|lambda|mathbf|mathrm|cdot|times|le|ge|in|mid|hat)\b|[A-Za-z0-9)\]]\^\{|[A-Za-z]_\{)')
SKIP_KEYS = {'latex', 'mermaid', 'code', 'symbol', 'diagram', 'pseudocode'}
def strip_math(s):
    s = re.sub(r'\$\$.*?\$\$', ' ', s, flags=re.S)
    s = re.sub(r'\$[^$\n]+?\$', ' ', s)
    s = re.sub(r'```.*?```', ' ', s, flags=re.S)
    return re.sub(r'`[^`]*`', ' ', s)
def walk(v, path, out):
    if isinstance(v, dict):
        for k, x in v.items():
            if k not in SKIP_KEYS: walk(x, path + '.' + k, out)
    elif isinstance(v, list):
        for i, x in enumerate(v): walk(x, f'{path}[{i}]', out)
    elif isinstance(v, str):
        if PAT.search(strip_math(v)): out.append((path, v))
for f in sys.argv[1:]:
    d = json.load(open(f))
    out = []
    walk(d, '', out)
    for p, v in out:
        print(f'=== {f} {p}')
        print(v)
        print()