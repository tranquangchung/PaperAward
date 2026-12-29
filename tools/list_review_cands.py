#!/usr/bin/env python3
"""List next review candidates, skipping peer IN_PROGRESS review claims too.
Prints top-N oldest-mtime safe candidates, one per line."""
import glob, json, os, sys, time
now = time.time()
N = int(sys.argv[1]) if len(sys.argv) > 1 else 5
out = []
for f in glob.glob("data/papers/*/*.json"):
    pid = os.path.basename(f)[:-5]
    if os.path.exists(f"data/reviews_claude/{pid}.json"):
        continue
    cdir = f".claims/review-{pid}"
    if os.path.isdir(cdir):
        # any review claim dir with a status (DONE or IN_PROGRESS) = skip;
        # empty dir = my own open claim, also skip (nothing of mine is open now,
        # but keep the guard).
        continue
    open_peer = False
    for c in os.listdir(".claims"):
        if c.startswith("review-") or c.startswith("figanim-") or pid not in c:
            continue
        if not os.path.exists(os.path.join(".claims", c, "status")):
            open_peer = True
            break
    if open_peer:
        continue
    if now - os.path.getmtime(f) < 3 * 3600:
        continue
    try:
        json.load(open(f))
    except Exception:
        continue
    out.append((os.path.getmtime(f), f))
out.sort()
for _, f in out[:N]:
    print(f)
print(f"# total: {len(out)}", file=sys.stderr)