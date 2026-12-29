#!/usr/bin/env python3
"""Dump exact reprs of fields that find_raw_math.py flagged.
Usage: python3 tools/dump_hits.py /tmp/raw_hits3.txt > /tmp/hits_dump.txt
Reads scanner output lines 'file  path  …ctx…', re-walks each file, prints
the FULL repr of every flagged string field (spans kept as-is)."""
import re, sys, json

SKIP_KEYS = {'latex', 'mermaid', 'code', 'symbol', 'diagram', 'pseudocode'}
PAT = re.compile(r'(\\(frac|sum|log|exp|sqrt|alpha|beta|theta|sigma|lambda|mathbf|mathrm|cdot|times|le|ge|in|mid|hat)\b|[A-Za-z0-9)\]]\^[\(\{]|[A-Za-z]_\{)')

def strip_math(s):
    s = re.sub(r'\$\$.*?\$\$', ' ', s, flags=re.S)
    s = re.sub(r'\$[^$\n]+?\$', ' ', s)
    s = re.sub(r'```.*?```', ' ', s, flags=re.S)
    return re.sub(r'`[^`]*`', ' ', s)

def get(d, path):
    # path like .a.b[0].c
    cur = d
    for tok in re.findall(r'\.([^.\[]+)|\[(\d+)\]', path):
        k, i = tok
        cur = cur[int(i)] if i else cur[k]
    return cur

hits = {}
for line in open(sys.argv[1], encoding='utf-8', errors='replace'):
    m = re.match(r'^(\S+)\s+(\.[^\s]+)\s', line)
    if not m:
        continue
    hits.setdefault(m.group(1), []).append(m.group(2))

for f, paths in hits.items():
    try:
        d = json.load(open(f))
    except Exception as e:
        print('ERR', f, e); continue
    print('=====', f)
    for p in paths:
        try:
            v = get(d, p)
        except Exception as e:
            print('GETERR', p, e); continue
        # verify still flagged after strip
        def still(x):
            if isinstance(x, dict):
                return any(still(v2) for k, v2 in x.items() if k not in SKIP_KEYS)
            if isinstance(x, list):
                return any(still(v2) for v2 in x)
            if isinstance(x, str):
                return bool(PAT.search(strip_math(x)))
            return False
        if not still(v):
            print('CLEAN', p); continue
        print(p, repr(v))