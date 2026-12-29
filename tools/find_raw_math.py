#!/usr/bin/env python3
"""List prose fields that contain LaTeX-looking math OUTSIDE $...$ (renders as raw text).
Usage: python3 tools/find_raw_math.py [files...]   (default: all papers + foundations)"""
import glob, json, re, sys
PAT = re.compile(r'(\\(frac|sum|log|exp|sqrt|alpha|beta|theta|sigma|lambda|mathbf|mathrm|cdot|times|le|ge|in|mid|hat)\b|[A-Za-z0-9)\]]\^[\(\{]|[A-Za-z]_\{)')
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
        m = PAT.search(strip_math(v))
        if m: out.append((path, strip_math(v)[max(0, m.start() - 30): m.end() + 30].replace('\n', ' ')))
files = sys.argv[1:] or sorted(glob.glob('data/papers/*/*.json') + glob.glob('data/foundations/*.json'))
total = 0
for f in files:
    try: d = json.load(open(f))
    except Exception: continue
    out = []; walk(d, '', out)
    for p, ctx in out:
        print(f'{f}  {p}  …{ctx}…'); total += 1
print('raw-math hits:', total, file=sys.stderr)
