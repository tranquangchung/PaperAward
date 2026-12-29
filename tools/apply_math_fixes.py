#!/usr/bin/env python3
"""Apply exact (old -> new, count) string fixes to paper JSONs.
Usage: python3 tools/apply_math_fixes.py pairs_ml1 [pairs_ml2 ...]
Each module must expose PAIRS = [(file, old, new, count), ...]
file is relative to data/papers/. Writes a file only if all its pairs match.
"""
import sys, json, collections

BASE = 'data/papers/'

def main():
    args = sys.argv[1:]
    done = set()
    if '--done' in args:
        i = args.index('--done')
        done = set(l.strip() for l in open(args[i + 1]) if l.strip())
        args = args[:i] + args[i + 2:]
    pairs_by_file = collections.OrderedDict()
    for modname in args:
        mod = __import__(modname)
        for f, o, n, c in mod.PAIRS:
            if f in done:
                continue
            pairs_by_file.setdefault(f, []).append((o, n, c))
    for f, pairs in pairs_by_file.items():
        path = BASE + f
        applied = 0
        try:
            raw = open(path, encoding='utf-8').read()
        except FileNotFoundError:
            print('NOFILE', f); continue
        for o, n, c in pairs:
            cnt = raw.count(o)
            if cnt:
                ro, rn = o, n.replace('\\', '\\\\')
            else:
                ro, rn = json.dumps(o)[1:-1], json.dumps(n)[1:-1]
            cnt = raw.count(ro)
            if cnt != c:
                print('MISMATCH', f, 'expected', c, 'found', cnt, 'for', o[:60])
                continue
            raw = raw.replace(ro, rn)
            applied += 1
        if not applied:
            continue
        try:
            json.loads(raw)
        except Exception as e:
            print('BADJSON', f, e); continue
        open(path, 'w', encoding='utf-8').write(raw)
        print('OK', f, len(pairs), 'pairs')

if __name__ == '__main__':
    main()