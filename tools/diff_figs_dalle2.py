#!/usr/bin/env python3
"""Show HTML figcaption vs JSON caption for figures 10 and 11."""
import json, re, html as htmlmod

PAPER = "data/papers/vision/dalle-icml2021.json"
HTMLF = ".cache/raw-2102.12092.html"

def norm(s):
    s = re.sub(r"<[^>]+>", " ", s)
    s = htmlmod.unescape(s).replace("\xa0", " ")
    s = re.sub(r"[^a-z0-9]+", " ", s.lower())
    return re.sub(r"\s+", " ", s).strip()

html = open(HTMLF, encoding="utf-8", errors="replace").read()
caps = [norm(c) for c in re.findall(r"<figcaption[^>]*>(.*?)</figcaption>", html, re.S)]
data = json.load(open(PAPER))
for fig in data.get("paper_figures", []):
    lab = fig.get("label", "")
    if lab not in ("Figure 10", "Figure 11"):
        continue
    ncap = norm(fig.get("caption", ""))
    print("== JSON:", lab)
    print(ncap)
    for hc in caps:
        if hc.startswith(norm(lab)):
            print("== HTML:", lab)
            print(hc)
            # first divergence point
            i = 0
            while i < min(len(ncap), len(hc)) and ncap[i] == hc[i]:
                i += 1
            print(f"-- diverge at {i}: JSON[..{ncap[i:i+60]}] HTML[..{hc[i:i+60]}]")
            break