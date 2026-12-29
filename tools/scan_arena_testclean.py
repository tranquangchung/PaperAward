"""Scan site paper JSONs for results mentioning test-clean WER (arena board helper)."""
import json, glob, re, sys

pat = re.compile(r"test[-_ ]?clean", re.I)

def walk(obj, path):
    if isinstance(obj, dict):
        for k, v in obj.items():
            yield from walk(v, path + [k])
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            yield from walk(v, path + [i])
    elif isinstance(obj, str):
        yield path, obj

for f in sorted(glob.glob("data/papers/*/*.json")):
    try:
        d = json.load(open(f))
    except Exception:
        continue
    hits = []
    for path, s in walk(d, []):
        if pat.search(s) and re.search(r"\d\.\d", s):
            hits.append((path, s[:220]))
    if hits:
        print("=" * 10, f, "id:", d.get("id"))
        for p, s in hits[:6]:
            print("  ", "/".join(map(str, p[:4])), "|", s.replace("\n", " "))