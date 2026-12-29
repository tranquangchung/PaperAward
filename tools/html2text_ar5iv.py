#!/usr/bin/env python3
"""Extract readable text from an ar5iv HTML dump. Usage:
python3 tools/html2text_ar5iv.py <in.html> <out.txt>
Math becomes its alttext LaTeX. Output is plain text, one block per line.
"""
import sys
from html.parser import HTMLParser

SKIP = {"script", "style", "head"}


class T(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out = []
        self.skip = 0

    def handle_starttag(self, tag, attrs):
        if tag in SKIP:
            self.skip += 1
        if tag == "math":
            for k, v in attrs:
                if k == "alttext":
                    self.out.append(f" ${v}$ ")
                    break
        elif tag in {"p", "div", "br", "li", "tr", "h1", "h2", "h3", "h4",
                     "h5", "h6", "section", "figcaption", "table"}:
            self.out.append("\n")
        elif tag in {"td", "th"}:
            self.out.append(" | ")

    def handle_endtag(self, tag):
        if tag in SKIP and self.skip:
            self.skip -= 1
        elif tag in {"p", "div", "li", "h1", "h2", "h3", "h4", "h5", "h6",
                     "figcaption"}:
            self.out.append("\n")

    def handle_data(self, data):
        if not self.skip:
            self.out.append(data)


def main():
    src, dst = sys.argv[1], sys.argv[2]
    with open(src, encoding="utf-8", errors="replace") as f:
        html = f.read()
    t = T()
    t.feed(html)
    text = "".join(t.out)
    lines = [ln.strip() for ln in text.splitlines()]
    lines = [ln for ln in lines if ln]
    with open(dst, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    print(f"{len(lines)} lines, {sum(len(l) for l in lines)} chars -> {dst}")


if __name__ == "__main__":
    main()