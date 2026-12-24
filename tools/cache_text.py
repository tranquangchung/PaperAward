#!/usr/bin/env python3
"""Fetch an arXiv HTML page (arxiv.org/html or ar5iv) and save plain text.

Usage: python3 tools/cache_text.py <url> <out.txt>
Tries the URL as-is; on failure or tiny output, tries the ar5iv mirror.
"""
import re
import subprocess
import sys
from html.parser import HTMLParser


class TextExtractor(HTMLParser):
    SKIP = {"script", "style", "head", "nav", "footer"}
    BLOCK = {"p", "div", "h1", "h2", "h3", "h4", "h5", "h6", "li", "tr",
             "br", "section", "article", "figcaption", "table"}

    def __init__(self):
        super().__init__()
        self.parts = []
        self.skip_depth = 0

    def handle_starttag(self, tag, attrs):
        if tag in self.SKIP:
            self.skip_depth += 1
        elif tag in self.BLOCK:
            self.parts.append("\n")

    def handle_endtag(self, tag):
        if tag in self.SKIP and self.skip_depth:
            self.skip_depth -= 1

    def handle_data(self, data):
        if not self.skip_depth:
            self.parts.append(data)


def fetch(url):
    r = subprocess.run(["curl", "-sL", "--max-time", "90", url],
                       capture_output=True, text=True)
    return r.stdout


def to_text(html):
    p = TextExtractor()
    p.feed(html)
    text = "".join(p.parts)
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n\s*\n+", "\n\n", text)
    return text.strip()


def main():
    url, out = sys.argv[1], sys.argv[2]
    html = fetch(url)
    if len(html) < 5000:  # failed or empty; try ar5iv
        m = re.search(r"(\d{4}\.\d{4,5})", url)
        if m:
            html = fetch(f"https://ar5iv.labs.arxiv.org/html/{m.group(1)}")
    text = to_text(html)
    if len(text) < 2000:
        print(f"ERROR: only {len(text)} chars from {url}", file=sys.stderr)
        sys.exit(1)
    with open(out, "w", encoding="utf-8") as f:
        f.write(text)
    print(f"{out}: {len(text)} chars, {len(text.split())} words")


if __name__ == "__main__":
    main()