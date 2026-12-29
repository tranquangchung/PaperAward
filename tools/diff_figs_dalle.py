#!/usr/bin/env python3
"""Compare dalle JSON figure captions against arXiv HTML figcaptions (normalized)."""
import json, re, html as htmlmod, sys

PAPER = "data/papers/vision/dalle-icml2021.json"
HTMLF = ".cache/raw-2102.12092.html"

def norm(s):
    s = re.sub(r"<[^>]+>", " ", s)
    s = htmlmod.unescape(s)
    s = s.replace("\u00a0", " ")
    s = re.sub(r"[^a-z0-9]+", " ", s.lower())
    s = re.sub(r"\s+", " ", s).strip()
    # collapse consecutive duplicated segments (rendering artifacts)
    prev = None
    while prev != s:
        prev = s
        s = re.sub(r"(\b\w+\s+\w+(?:\s+\w+){0,6}?)\s+\1\b", r"\1", s)
    return s

data = json.load(open(PAPER))
html = open(HTMLF, encoding="utf-8", errors="replace").read()

caps = re.findall(r"<figcaption[^>]*>(.*?)</figcaption>", html, re.S)
norm_caps = [norm(c) for c in caps]
alltext = norm(" ".join(caps))
print(f"html figcaptions: {len(caps)}")

bad = 0
for fig in data.get("paper_figures", []):
    cap = fig.get("caption", "")
    ncap = norm(cap)
    if not ncap:
        continue
    found = any(ncap in hc for hc in norm_caps) or ncap in alltext
    status = "OK " if found else "MISS"
    if not found:
        bad += 1
    print(f"{status} {fig.get('label','?')}: {cap[:60]}...")
    if not found:
        # show closest html caption by prefix overlap
        words = ncap.split()[:8]
        for hc in norm_caps:
            if words[0] in hc and words[1] if len(words) > 1 else True:
                print("   HTML:", hc[:200])
                break
print("MISSING:", bad)
sys.exit(1 if bad else 0)