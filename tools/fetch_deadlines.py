#!/usr/bin/env python3
"""Conference deadlines for the Deadlines page (owner request 2026-12-28).
Source: github.com/ccfddl/ccf-deadlines (MIT License) — one YAML per conference.
Writes data/deadlines.json: upcoming + recent editions of AI/speech/NLP/vision/ML venues.
Network: GitHub only, ~60 small files; run at most daily (hourly job checks the file age)."""
import json, sys, time, urllib.request, yaml, datetime as dt
API = "https://api.github.com/repos/ccfddl/ccf-deadlines/contents/conference/"
RAW = "https://raw.githubusercontent.com/ccfddl/ccf-deadlines/main/conference/"
CATS = ["AI", "MX", "CG", "DB", "HI"]   # AI, multimedia (speech/ICASSP/ACM MM), graphics, data mining (KDD/WWW), HCI
KEEP = None  # None = keep every venue in AI; for other categories keep only these (lowercase sub/title)
OTHER_KEEP = {"icassp", "interspeech", "mm", "icme", "siggraph", "kdd", "www", "sigir", "wsdm", "cikm", "chi", "uist", "asru", "slt"}
def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "paperaward-deadlines"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8")
out = []; now = dt.datetime.utcnow()
for cat in CATS:
    try:
        files = [x["name"] for x in json.loads(get(API + cat)) if x["name"].endswith(".yml")]
    except Exception as e:
        print("skip", cat, e, file=sys.stderr); continue
    for fn in files:
        if cat != "AI" and fn[:-4].lower() not in OTHER_KEEP:
            continue
        try:
            items = yaml.safe_load(get(RAW + cat + "/" + fn)) or []
        except Exception as e:
            print("skip", fn, e, file=sys.stderr); continue
        for c in items:
            for ed in c.get("confs", []):
                for tl in ed.get("timeline", []) or []:
                    d = str(tl.get("deadline", ""))
                    if not d or d.upper() == "TBD":
                        continue
                    try:
                        when = dt.datetime.strptime(d[:19], "%Y-%m-%d %H:%M:%S")
                    except ValueError:
                        continue
                    if when < now - dt.timedelta(days=200):
                        continue
                    out.append({"title": c.get("title"), "description": c.get("description"),
                                "ccf": (c.get("rank") or {}).get("ccf"), "core": (c.get("rank") or {}).get("core"),
                                "category": cat, "sub": c.get("sub"), "year": ed.get("year"), "link": ed.get("link"),
                                "deadline": d[:19], "abstract_deadline": str(tl.get("abstract_deadline") or "")[:19] or None,
                                "comment": tl.get("comment"), "timezone": ed.get("timezone"),
                                "date": ed.get("date"), "place": ed.get("place")})
        time.sleep(0.2)
out.sort(key=lambda x: x["deadline"])
json.dump({"source": "https://github.com/ccfddl/ccf-deadlines", "license": "MIT",
           "fetched": now.strftime("%Y-%m-%d %H:%M UTC"), "deadlines": out},
          open("data/deadlines.json", "w"), ensure_ascii=False, indent=1)
print(len(out), "deadlines")
