#!/usr/bin/env python3
"""Fetch Semantic Scholar citation counts for every paper with an arxiv_id
(one batch request) into data/citations.json {paper_id: {count, checked}}.
Keeps old values when the API fails. Run before build_index (build_dist does)."""
import datetime, glob, json, os, subprocess, time
ROOT = os.path.join(os.path.dirname(__file__), '..')
OUT = os.path.join(ROOT, 'data', 'citations.json')
old = json.load(open(OUT)) if os.path.exists(OUT) else {}
ids = {}
for f in glob.glob(os.path.join(ROOT, 'data/papers/*/*.json')):
    try: d = json.load(open(f))
    except Exception: continue
    a = (d.get('arxiv_id') or '').strip()
    if d.get('id') and a: ids[d['id']] = a.split('v')[0] if a[:4].isdigit() else a
pids = list(ids)
today = datetime.date.today().isoformat()
fresh = [p for p in pids if old.get(p, {}).get('checked') != today]
for i in range(0, len(fresh), 400):
    chunk = fresh[i:i + 400]
    body = json.dumps({'ids': ['arXiv:' + ids[p] for p in chunk]})
    res = None
    for t in range(3):
        r = subprocess.run(['curl', '-s', '-m', '60', '-X', 'POST', '-H', 'Content-Type: application/json',
                            '-d', body, 'https://api.semanticscholar.org/graph/v1/paper/batch?fields=citationCount'],
                           capture_output=True, text=True)
        try:
            res = json.loads(r.stdout)
            if isinstance(res, list): break
        except Exception: pass
        res = None; time.sleep(5)
    if not res: print('citations: API unavailable, keeping old values'); continue
    for p, x in zip(chunk, res):
        if x and isinstance(x.get('citationCount'), int):
            old[p] = {'count': x['citationCount'], 'checked': today}
        else:  # not found on Semantic Scholar: do not retry until tomorrow
            old.setdefault(p, {'count': None})['checked'] = today
json.dump(old, open(OUT, 'w'), indent=1, sort_keys=True)
print(f'citations: {sum(1 for p in pids if p in old)}/{len(pids)} papers have counts')
