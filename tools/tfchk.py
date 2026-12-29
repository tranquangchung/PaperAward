#!/usr/bin/env python3
"""Check patterns against normalized toolformer paper text.
Usage: python3 -I tools/tfchk.py PATTERN [PATTERN ...]
Patterns are ligature-free ASCII; spaces in patterns are stripped
(matching is done on whitespace-normalized text with spaces removed
around them). Prints up to 3 hits per pattern with context slices.
"""
import re
import sys

TXT = ".cache/toolformer-neurips2023.txt"

LIG = str.maketrans({
    "ﬁ": "fi", "ﬂ": "fl", "ﬃ": "ffi", "ﬀ": "ff", "ﬄ": "ffl",
    "–": "-", "—": "-", "−": "-", "’": "'", "‘": "'", "“": '"', "”": '"',
})

def norm(s: str) -> str:
    s = s.translate(LIG)
    s = re.sub(r"\s+", " ", s)
    return s

def main() -> None:
    raw = norm(open(TXT, encoding="utf-8", errors="replace").read())
    for pat in sys.argv[1:]:
        pat = norm(pat)
        # match ignoring single spaces: pattern with spaces -> allow runs
        rx = re.escape(pat)
        rx = rx.replace(r"\ ", r"\s*")
        rx = rx.replace(r"\-", "[-\u2010\u2011]")  # hyphen variants
        hits = list(re.finditer(rx, raw))
        print(f"== {pat!r}: {len(hits)} hits")
        for h in hits[:3]:
            a, b = max(0, h.start() - 120), min(len(raw), h.end() + 120)
            print("   ..." + raw[a:b].replace("\n", " ") + "...")
        print()

if __name__ == "__main__":
    main()