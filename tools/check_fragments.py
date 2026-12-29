import sys

path = sys.argv[1]
frags = sys.argv[2:]
with open(path, encoding="utf-8", errors="replace") as f:
    text = f.read()
flat = " ".join(text.split())
for fr in frags:
    fflat = " ".join(fr.split())
    idxs = []
    start = 0
    while len(idxs) < 4:
        i = flat.find(fflat, start)
        if i < 0:
            break
        idxs.append(i)
        start = i + 1
    if not idxs:
        print(f"MISSING: {fr!r}")
        continue
    for i in idxs[:2]:
        ctx = flat[max(0, i - 90): i + 130]
        print(f"FOUND {fr!r}: ...{ctx}...")
    print("---")