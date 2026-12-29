#!/usr/bin/env python3
"""Search a (possibly NUL-containing) GT text for a regex; print line numbers + snippets.
Usage: python3 -I tools/gt_search.py <file> <regex> [max_lines]
"""
import re
import sys


def main():
    path, pattern = sys.argv[1], sys.argv[2]
    limit = int(sys.argv[3]) if len(sys.argv) > 3 else 6
    data = open(path, "rb").read().replace(b"\x00", b"").decode("utf-8", "ignore")
    rx = re.compile(pattern)
    hits = 0
    for i, line in enumerate(data.splitlines(), 1):
        if rx.search(line):
            snippet = line.strip()[:180]
            print(f"L{i}: {snippet}")
            hits += 1
            if hits >= limit:
                print(f"...stopped at {limit} hits")
                break
    if hits == 0:
        print("NO MATCHES")


if __name__ == "__main__":
    main()