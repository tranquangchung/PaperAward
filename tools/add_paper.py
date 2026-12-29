#!/usr/bin/env python3
"""Add papers to the writing queue by hand.
Usage:  python3 tools/add_paper.py "<title or arXiv id>" [--domain speech|nlp|vision|ml|auto] [--year 2025] [--venue "ICLR 2025"] [--note "why"]
        python3 tools/add_paper.py --file list.txt      (one title or arXiv id per line)
Skips anything already on the site or already queued. Manual items go to the FRONT of the queue."""
import argparse, glob, json, re, os
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
norm = lambda t: re.sub(r'[^a-z0-9]', '', (t or '').lower())[:60]
ap = argparse.ArgumentParser(); ap.add_argument('what', nargs='?'); ap.add_argument('--file')
ap.add_argument('--domain', default='auto'); ap.add_argument('--year', type=int); ap.add_argument('--venue'); ap.add_argument('--note')
a = ap.parse_args()
todo = [l.strip() for l in open(a.file)] if a.file else [a.what]
todo = [t for t in todo if t]
q = json.load(open('data/queue_backlog.json'))
items = q if isinstance(q, list) else q['items']
have_t, have_a = {norm(i.get('title_hint')) for i in items}, {i.get('arxiv') for i in items if i.get('arxiv')}
for f in glob.glob('data/papers/*/*.json'):
    try: d = json.load(open(f))
    except Exception: continue
    have_t.add(norm(d.get('title'))); have_a.add((d.get('arxiv_id') or '').split('v')[0])
new = []
for t in todo:
    ax = t if re.fullmatch(r'\d{4}\.\d{4,5}', t) else None
    if (ax and ax in have_a) or (not ax and norm(t) in have_t):
        print('already have:', t); continue
    n = sum(1 for i in items if str(i.get('key', '')).startswith('man')) + len(new)
    it = {'key': f'man{n:04d}', 'domain': a.domain, 'title_hint': t if not ax else f'arXiv {ax}', 'year': a.year,
          'arxiv': ax, 'venue_hint': a.venue, 'source': 'manual', 'coordinator_note': a.note}
    new.append({k: v for k, v in it.items() if v is not None}); print('queued:', t)
items[:0] = new
json.dump(q, open('data/queue_backlog.json', 'w'), indent=1)
print(f'added {len(new)}; queue now {len(items)}')
