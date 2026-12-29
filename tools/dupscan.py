import json, glob, os, re

existing_arxiv = set()
existing_norm = set()

def norm(s):
    s = (s or "").lower()
    s = re.sub(r"[^a-z0-9 ]", " ", s)
    return " ".join(s.split())

for f in glob.glob("data/papers/*/*.json"):
    try:
        p = json.load(open(f))
    except Exception:
        continue
    a = p.get("arxiv_id")
    if a:
        existing_arxiv.add(str(a).strip())
    for t in [p.get("title"), p.get("id")]:
        if t:
            existing_norm.add(norm(str(t)))

b = json.load(open("data/queue_backlog.json"))
items = b if isinstance(b, list) else b.get("items", b)
dups, fresh = [], []
for i, it in enumerate(items):
    if not isinstance(it, dict) or not it.get("key"):
        continue
    if os.path.isdir(".claims/" + it["key"]):
        continue  # already claimed (incl. our DONE ones)
    a = str(it.get("arxiv") or "").strip()
    th = norm(it.get("title_hint") or "")
    isdup = (a and a in existing_arxiv) or (th and th in existing_norm)
    (dups if isdup else fresh).append((i, it))

print("total unclaimed:", len(dups) + len(fresh))
print("duplicates:", len(dups))
for i, it in dups[:20]:
    print("  DUP", i, it["key"], it.get("arxiv"), (it.get("title_hint") or "")[:60])
print("first fresh items:")
for i, it in fresh[:15]:
    print("  NEW", i, it["key"], it.get("domain"), it.get("arxiv"), (it.get("title_hint") or "")[:70])