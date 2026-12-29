#!/usr/bin/env python3
"""Map figure images to figure numbers using captions in the arXiv HTML."""
import re

html = open(".cache/2311.03099.html", encoding="utf-8").read()
# find image srcs and the following "Figure N" caption
for m in re.finditer(r'<img[^>]*src="([^"]*figures/[^"]*)"[^>]*>(.{0,2000}?)</figure>', html, re.S):
    src, tail = m.group(1), m.group(2)
    cap = re.search(r'Figure\s+(\d+)\s*:', re.sub(r'<[^>]+>', ' ', tail))
    print(src.split("figures/")[1], "-> Figure", cap.group(1) if cap else "?")