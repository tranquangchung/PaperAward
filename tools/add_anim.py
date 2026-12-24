#!/usr/bin/env python3
"""Insert (or replace) the SPEC_V2 "animation" block of a paper JSON.

Usage: python3 -I tools/add_anim.py <file.json> <src> <caption>
The key is placed right after "diagram" (matching wav2vec2-neurips2020.json),
or appended before "idea_in_5" when there is no diagram.
"""
import json
import sys
from collections import OrderedDict

def main():
    path, src, caption = sys.argv[1:4]
    with open(path, encoding="utf-8") as f:
        d = json.load(f, object_pairs_hook=OrderedDict)
    anim = OrderedDict([("src", src), ("caption", caption)])
    out = OrderedDict()
    inserted = False
    for k, v in d.items():
        if k == "animation":
            continue
        out[k] = v
        if k == "diagram" and not inserted:
            out["animation"] = anim
            inserted = True
    if not inserted:
        for k in list(out.keys()):
            if k == "idea_in_5":
                items = list(out.items())
                out = OrderedDict()
                for kk, vv in items:
                    if kk == "idea_in_5":
                        out["animation"] = anim
                    out[kk] = vv
                inserted = True
                break
    if not inserted:
        out["animation"] = anim
    with open(path, "w", encoding="utf-8") as f:
        json.dump(out, f, indent=2, ensure_ascii=False)
        f.write("\n")
    print("updated", path)

if __name__ == "__main__":
    main()