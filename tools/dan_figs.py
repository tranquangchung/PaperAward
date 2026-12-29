#!/usr/bin/env python3
"""Extract figure image srcs + verbatim captions from ar5iv HTML of DAN."""
import re, html, sys

path = sys.argv[1] if len(sys.argv) > 1 else ".cache/dan_ar5iv.html"
src = open(path, encoding="utf-8", errors="replace").read()

def clean(s):
    # math -> alttext (LaTeX source), then strip tags
    s = re.sub(r'<math[^>]*alttext="([^"]*)"[^>]*>.*?</math>',
               lambda m: " " + html.unescape(m.group(1)) + " ", s, flags=re.S)
    s = re.sub(r'<[^>]+>', ' ', s)
    s = html.unescape(s)
    return re.sub(r'\s+', ' ', s).strip()

# figures with their content
figs = re.findall(r'<figure[^>]*id="([^"]+)"[^>]*>(.*?)</figure>', src, flags=re.S)
for fid, body in figs:
    imgs = re.findall(r'<img[^>]*src="([^"]+)"', body)
    cap = re.search(r'<figcaption[^>]*>(.*?)</figcaption>', body, flags=re.S)
    captxt = clean(cap.group(1)) if cap else "(no caption)"
    print(f"== {fid}")
    for im in imgs:
        print("  IMG", im)
    print("  CAP", captxt[:400])