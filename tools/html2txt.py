#!/usr/bin/env python3
"""Convert an arXiv LaTeXML HTML file to plain text. Usage: html2txt.py in.html out.txt"""
import sys
from html.parser import HTMLParser

SKIP = {"script", "style", "head"}
BLOCK = {"p", "div", "section", "h1", "h2", "h3", "h4", "h5", "h6", "li",
         "figcaption", "table", "tr", "br", "article", "header", "footer"}


class T(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out = []
        self.skip = 0

    def handle_starttag(self, tag, attrs):
        if tag in SKIP:
            self.skip += 1
        elif tag in BLOCK:
            self.out.append("\n")

    def handle_endtag(self, tag):
        if tag in SKIP:
            self.skip = max(0, self.skip - 1)
        elif tag in BLOCK:
            self.out.append("\n")

    def handle_data(self, data):
        if not self.skip:
            self.out.append(data)


p = T()
with open(sys.argv[1], encoding="utf-8", errors="replace") as f:
    p.feed(f.read())
text = "".join(p.out)
lines = [ln.strip() for ln in text.splitlines()]
with open(sys.argv[2], "w", encoding="utf-8") as f:
    f.write("\n".join(ln for ln in lines if ln))
print("wrote", sys.argv[2])