#!/usr/bin/env python3
"""Add/update the "animation" field in a paper JSON, preserving order.
Usage: python3 -I tools/anim/setanim.py <paper.json> <src> <caption>
"""
import json
import sys
from collections import OrderedDict

def main():
    path, src, caption = sys.argv[1:4]
    with open(path, encoding="utf-8") as f:
        d = json.load(f, object_pairs_hook=OrderedDict)
    d["animation"] = OrderedDict([("src", src), ("caption", caption)])
    with open(path, "w", encoding="utf-8") as f:
        json.dump(d, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print("updated", path)

if __name__ == "__main__":
    main()