#!/usr/bin/env python3
"""One-shot builder for the Test-of-Time award data (task: TEST-OF-TIME
AWARD RESEARCHER, 2026-12-24). Reads /tmp/tt_entries.tsv (91 verified rows)
and:
  1. writes data/test_of_time.json  (all 91 entries, indent=2)
  2. prepends tt### items to data/queue_backlog.json by TEXT SURGERY, so
     every other byte of that file is preserved (indent=1 style)
  3. edits the 13 site paper JSONs (award + sources ONLY): read -> verify
     byte-exact round-trip -> change two fields -> write. A file whose
     round-trip is not byte-exact is left untouched and reported for
     manual editing (concurrent workers may be editing it).
Every target file is re-read at run time.
"""
import json
import sys

TSV = "/tmp/tt_entries.tsv"
ROOT = "/data/tranquangchung/workspace/My_App/PaperAward"
AWARD_MAX = 60

rows = []
with open(TSV, encoding="utf-8") as f:
    for ln, line in enumerate(f, 1):
        line = line.rstrip("\n")
        if not line.strip():
            continue
        p = line.split("\t")
        if len(p) != 8:
            sys.exit(f"TSV line {ln}: expected 8 columns, got {len(p)}")
        award, title, orig, arxiv, source, action, domain, year = p
        rows.append({
            "award": award, "title": title, "orig": orig,
            "arxiv": None if arxiv == "-" else arxiv,
            "source": source, "action": action,
            "domain": domain, "year": int(year),
        })

for r in rows:
    if len(r["award"]) > AWARD_MAX:
        sys.exit(f"award too long ({len(r['award'])}): {r['award']}")

# ---- 1. data/test_of_time.json -------------------------------------------
entries = [{
    "award": r["award"],
    "title": r["title"],
    "original_venue_year": r["orig"],
    "arxiv": r["arxiv"],
    "source": r["source"],
} for r in rows]
out = json.dumps(entries, indent=2, ensure_ascii=False) + "\n"
with open(f"{ROOT}/data/test_of_time.json", "w", encoding="utf-8") as f:
    f.write(out)
print(f"test_of_time.json: {len(entries)} entries written")

# ---- 2. prepend tt items to data/queue_backlog.json ----------------------
backlog = [r for r in rows if r["action"] == "backlog"]
qpath = f"{ROOT}/data/queue_backlog.json"
with open(qpath, encoding="utf-8") as f:
    qraw = f.read()
qdata = json.loads(qraw)
existing = {it.get("key") for it in qdata["items"]}
items = []
for i, r in enumerate(backlog, 1):
    key = f"tt{i:03d}"
    if key in existing:
        sys.exit(f"key collision: {key}")
    it = {"key": key, "domain": r["domain"], "title_hint": r["title"],
          "year": r["year"]}
    if r["arxiv"]:
        it["arxiv"] = r["arxiv"]
    it["venue_hint"] = r["orig"]
    it["award"] = r["award"]
    it["award_source"] = r["source"]
    items.append(it)

lines = qraw.split("\n")
idx = next(i for i, l in enumerate(lines) if l.strip() == '"items": [')
block = []
for it in items:
    s = json.dumps(it, indent=1, ensure_ascii=False)
    block.extend("  " + l for l in s.split("\n"))
    block[-1] += ","
new_raw = "\n".join(lines[:idx + 1] + block + lines[idx + 1:])
chk = json.loads(new_raw)
assert len(chk["items"]) == len(qdata["items"]) + len(items)
with open(qpath, "w", encoding="utf-8") as f:
    f.write(new_raw)
print(f"queue_backlog.json: prepended {len(items)} items "
      f"({len(qdata['items'])} -> {len(chk['items'])})")

# ---- 3. site paper files: award + sources only ---------------------------
for r in rows:
    if not r["action"].startswith("site:"):
        continue
    path = f"{ROOT}/data/papers/{r['action'][5:]}.json"
    with open(path, encoding="utf-8") as f:
        raw = f.read()
    try:
        data = json.loads(raw)
    except Exception as e:
        print(f"SKIP-BROKEN {path}: {e}")
        continue
    rt = json.dumps(data, indent=2, ensure_ascii=False) + "\n"
    if rt != raw:
        print(f"SKIP-FORMAT {path}: not byte-exact round-trip, manual edit")
        continue
    aw = data.get("award")
    if not aw:
        data["award"] = r["award"]
    elif r["award"] not in aw:
        joined = aw + " · " + r["award"]
        if len(joined) > AWARD_MAX:
            print(f"SKIP-AWARD {path}: joined {len(joined)} chars: {joined}")
            continue
        data["award"] = joined
    srcs = data.get("sources")
    if not isinstance(srcs, list):
        srcs = []
        data["sources"] = srcs
    if not any(r["source"] in s for s in srcs if isinstance(s, str)):
        srcs.append(r["source"])
    with open(path, "w", encoding="utf-8") as f:
        f.write(json.dumps(data, indent=2, ensure_ascii=False) + "\n")
    print(f"OK {path}: award={data['award']!r} ({len(data['award'])} ch), "
          f"{len(srcs)} sources")

n_site = sum(1 for r in rows if r["action"].startswith("site:"))
print(f"done: {len(rows)} rows, {len(backlog)} backlog, {n_site} site files")