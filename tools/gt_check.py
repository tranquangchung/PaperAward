import sys, re
gt_path = sys.argv[1]
nums = sys.argv[2:]
text = open(gt_path, "rb").read().replace(b"\x00", b"").decode("utf-8", "replace")
lines = text.splitlines()
for n in nums:
    hits = []
    for i, ln in enumerate(lines):
        for m in re.finditer(re.escape(n), ln):
            s = max(0, m.start() - 60)
            e = min(len(ln), m.end() + 60)
            hits.append(f"L{i+1}: ...{ln[s:e]}...")
    print(f"== {n} ({len(hits)} hits)")
    for h in hits[:6]:
        print("  " + h)