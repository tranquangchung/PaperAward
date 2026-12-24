#!/usr/bin/env python3
"""Strip HTML to plain text: python3 -I tools/html2txt.py in.html out.txt"""
import re, sys
from html.parser import HTMLParser

class T(HTMLParser):
    SKIP = {"script", "style", "head", "nav", "footer"}
    def __init__(self):
        super().__init__()
        self.out, self.skip = [], 0
    def handle_starttag(self, tag, attrs):
        if tag in self.SKIP:
            self.skip += 1
        if tag in ("p", "div", "br", "li", "tr", "h1", "h2", "h3", "h4", "section", "figcaption", "table"):
            self.out.append("\n")
        if tag == "td":
            self.out.append(" ")
    def handle_endtag(self, tag):
        if tag in self.SKIP and self.skip:
            self.skip -= 1
    def handle_data(self, data):
        if not self.skip:
            self.out.append(data)

p = T()
p.feed(open(sys.argv[1], encoding="utf-8", errors="ignore").read())
txt = "".join(p.out)
txt = re.sub(r"[ \t]+", " ", txt)
txt = re.sub(r"\n\s*\n+", "\n", txt)
open(sys.argv[2], "w", encoding="utf-8").write(txt)
print(sys.argv[2], len(txt), "chars")