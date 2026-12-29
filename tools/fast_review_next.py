#!/usr/bin/env python3
"""Fast equivalent of claude_review_next.py candidate selection.
Prints the next paper JSON (oldest mtime) that has no review, no open Claude review claim,
is valid JSON, and was not modified in the last 3h. Mirrors the SAFE check for --check."""
import glob, json, os, sys, time
now = time.time()
# Build claim dirs once, and which have an open (status-less) non-review claim keyed by nothing.
claims = os.listdir(".claims")
open_claims = []  # list of claim dir names that are non-review and status-less
for c in claims:
    if c.startswith("review-"):
        continue
    if not os.path.exists(os.path.join(".claims", c, "status")):
        open_claims.append(c)

def has_open_claim(pid):
    for c in open_claims:
        if pid in c:
            return c
    return None

def mine_claim(pid):
    d = f".claims/review-{pid}"
    return os.path.isdir(d) and not os.path.exists(os.path.join(d, "status"))

def safe(f, verbose=False):
    pid = os.path.basename(f)[:-5]
    mine = mine_claim(pid)
    if not mine and now - os.path.getmtime(f) < 3 * 3600:
        if verbose: return "modified <3h ago"
        return True if not mine else False
    try:
        json.load(open(f))
    except Exception:
        if verbose: return "invalid JSON"
        return False
    c = has_open_claim(pid)
    if c:
        if verbose: return f"open claim {c}"
        return False
    return True

if len(sys.argv) > 2 and sys.argv[1] == "--check":
    ok = safe(sys.argv[2], verbose=False)
    # verbose variant
    pid = os.path.basename(sys.argv[2])[:-5]
    if ok:
        print("SAFE")
    else:
        # figure out why
        if not mine_claim(pid) and now - os.path.getmtime(sys.argv[2]) < 3*3600:
            print("UNSAFE: modified <3h ago")
        else:
            try:
                json.load(open(sys.argv[2]))
                c = has_open_claim(pid)
                print(f"UNSAFE: open claim {c}" if c else "UNSAFE: invalid JSON")
            except Exception:
                print("UNSAFE: invalid JSON (writer in progress?)")
    sys.exit(0 if ok else 1)

cands = []
for f in glob.glob("data/papers/*/*.json"):
    pid = os.path.basename(f)[:-5]
    if os.path.exists(f"data/reviews_claude/{pid}.json") or mine_claim(pid):
        continue
    if safe(f):
        cands.append((os.path.getmtime(f), f))
cands.sort()
print(cands[0][1] if cands else "NONE")
print(f"# total candidates: {len(cands)}", file=sys.stderr)