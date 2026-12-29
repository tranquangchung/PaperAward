#!/usr/bin/env python3
"""Extract full verbatim figure captions from an arXiv HTML file.
Usage: python3 -I tools/figcap.py <html-file> <fig-number> [...]
Prints "Figure N: <caption>" lines."""
import sys, re, html

path = sys.argv[1]
nums = [int(x) for x in sys.argv[2:]]
src = open(path, encoding="utf-8", errors="replace").read()

for n in nums:
    # figure blocks look like <figure ... id="Sx.Fy" ...> ... <figcaption ...>...</figcaption> ... </figure>
    pat = re.compile(
        r'<figure[^>]*id="[^"]*\.F%d"[^>]*>(.*?)</figure>' % n, re.S)
    m = pat.search(src)
    if not m:
        print("Figure %d: NOT FOUND" % n)
        continue
    block = m.group(1)
    cm = re.search(r'<figcaption[^>]*>(.*?)</figcaption>', block, re.S)
    if not cm:
        print("Figure %d: no figcaption" % n)
        continue
    cap = cm.group(1)
    cap = re.sub(r'<span[^>]*class="ltx_tag[^"]*"[^>]*>.*?</span>', '', cap, flags=re.S)
    cap = re.sub(r'<[^>]+>', '', cap)
    cap = html.unescape(cap)
    cap = re.sub(r'\s+', ' ', cap).strip()
    print("Figure %d: %s" % (n, cap))
    print()