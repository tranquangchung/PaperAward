#!/usr/bin/env python3
"""List open review-claim dirs older than a threshold, oldest first, with
paper mtime and .cache text availability, to find adoptable stale claims."""
import glob, json, os, sys, time

now = time.time()
thresh_h = float(sys.argv[1]) if len(sys.argv) > 1 else 12.0
rows = []
for f in glob.glob("data/papers/*/*.json"):
    pid = os.path.basename(f)[:-5]
    if os.path.exists(f"data/reviews_claude/{pid}.json"):
        continue
    cd = f".claims/review-{pid}"
    if not os.path.isdir(cd):
        continue
    if os.path.exists(os.path.join(cd, "status")) or os.path.exists(os.path.join(cd, "DONE")):
        continue
    cm = os.path.getmtime(cd)
    age_h = (now - cm) / 3600.0
    if age_h < thresh_h:
        continue
    pm = os.path.getmtime(f)
    # find cache text
    aid = None
    try:
        d = json.load(open(f))
        aid = d.get("arxiv_id") or d.get("id") or ""
    except Exception:
        aid = "??"
    txt = os.path.exists(f".cache/{aid}.txt")
    pdf = os.path.exists(f".cache/{aid}.pdf")
    rows.append((age_h, pid, pm, aid, txt, pdf))
rows.sort(reverse=True)
for age_h, pid, pm, aid, txt, pdf in rows[:25]:
    print(f"{age_h:6.1f}h  {pid:35s} paper_age={(now-pm)/3600:5.1f}h  aid={aid:12s} txt={txt} pdf={pdf}")
print(f"total stale open: {len(rows)}")