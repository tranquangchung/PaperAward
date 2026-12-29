#!/usr/bin/env python3
"""Convert key_equations symbols strings "latex: meaning" -> {symbol, meaning}."""
import json

PATH = "/data/tranquangchung/workspace/My_App/PaperAward/data/papers/ml/vectormapnet-icml2023.json"


def split_sym(s):
    # symbol is the leading $...$ run (possibly with plain text before ':')
    if ":" not in s:
        return None
    # find first ':' that is outside $...$
    in_math = False
    i = 0
    while i < len(s):
        c = s[i]
        if c == "$":
            in_math = not in_math
        elif c == ":" and not in_math:
            sym = s[:i].strip()
            mean = s[i + 1:].strip()
            if sym and mean:
                return sym, mean
        i += 1
    return None


def main():
    d = json.load(open(PATH))
    n = 0
    for eq in d.get("key_equations", []):
        syms = eq.get("symbols")
        if not syms:
            continue
        new = []
        changed = False
        for s in syms:
            if isinstance(s, dict):
                new.append(s)
                continue
            parts = split_sym(s)
            if parts is None:
                raise SystemExit("cannot split: %r" % s)
            new.append({"symbol": parts[0], "meaning": parts[1]})
            changed = True
            n += 1
        if changed:
            eq["symbols"] = new
    with open(PATH, "w") as f:
        json.dump(d, f, indent=2, ensure_ascii=False)
        f.write("\n")
    print("converted", n, "symbols")


if __name__ == "__main__":
    main()