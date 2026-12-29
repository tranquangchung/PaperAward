#!/usr/bin/env python3
"""Two-phase fix for shortgpt-acl2024 venue: paper is Findings of ACL 2025
( DOI 10.18653/v1/2025.findings-acl.1035 ), not ACL 2024 main."""
import sys

PATH = "data/papers/nlp/shortgpt-acl2024.json"

FIXES = [
    ('"year": 2024,\n  "venue": "ACL 2024",\n  "conference": "ACL",',
     '"year": 2025,\n  "venue": "Findings of ACL 2025",\n  "conference": "Findings of ACL",',
     1),
]

def main():
    with open(PATH, encoding="utf-8") as f:
        text = f.read()
    # Phase 1: assert all counts against ORIGINAL text
    for old, new, cnt in FIXES:
        n = text.count(old)
        if n != cnt:
            print(f"FAIL: pattern count {n} != {cnt}: {old[:60]!r}")
            sys.exit(1)
    # Phase 2: apply
    for old, new, cnt in FIXES:
        text = text.replace(old, new)
    with open(PATH, "w", encoding="utf-8") as f:
        f.write(text)
    print("OK: venue fixed")

if __name__ == "__main__":
    main()