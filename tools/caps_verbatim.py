#!/usr/bin/env python3
"""Check paper_figures captions are verbatim substrings of the extracted paper text."""
import json
import re
import sys
import difflib


def norm(t: str) -> str:
    t = t.replace('\ufb01', 'fi').replace('\ufb02', 'fl').replace('\ufb00', 'ff')
    t = re.sub(r'(\w)-\s+(\w)', r'\1\2', t)
    t = re.sub(r'\s+', ' ', t)
    return t


def main() -> None:
    jpath, tpath = sys.argv[1], sys.argv[2]
    with open(jpath, encoding='utf-8') as f:
        data = json.load(f)
    with open(tpath, encoding='utf-8', errors='replace') as f:
        text = norm(f.read())
    for fig in data.get('paper_figures', []):
        cap = norm(fig.get('caption', ''))
        if not cap:
            print('NO-CAPTION', fig.get('src'))
            continue
        if cap in text:
            print('OK  ', fig.get('src'))
        else:
            print('MISS', fig.get('src'))
            sm = difflib.SequenceMatcher(None, cap, text)
            best = sm.get_longest_match(0, len(cap), 0, len(text))
            start = max(0, best.b - 40)
            print('  json:', cap[:120])
            print('  txt :', text[start:start + len(cap) + 80])


if __name__ == '__main__':
    main()