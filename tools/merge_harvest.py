#!/usr/bin/env python3
"""Append top-cited harvested papers (.cache/harvest, Semantic Scholar) to
data/queue_backlog.json, skipping ones already on the site or in the backlog.
Per venue-year: top N above a citation threshold that scales with paper age.
ML venues (NeurIPS/ICML/ICLR) get domain "auto" (worker decides speech/nlp/vision, or SKIP)."""
import glob, json, re, datetime
norm = lambda t: re.sub(r'[^a-z0-9]', '', (t or '').lower())[:60]
have_t, have_a = set(), set()
for f in glob.glob('data/papers/*/*.json'):
    try: d = json.load(open(f))
    except Exception: continue
    have_t.add(norm(d.get('title'))); have_a.add((d.get('arxiv_id') or '').split('v')[0])
q = json.load(open('data/queue_backlog.json'))
items = q if isinstance(q, list) else q['items']
for i in items:
    have_t.add(norm(i.get('title_hint', '').split('(')[0]))
    if i.get('arxiv'): have_a.add(i['arxiv'])
year_now = datetime.date.today().year
added = 0
for f in sorted(glob.glob('.cache/harvest/*.json')):
    d = json.load(open(f)); age = max(1, year_now - d['year'])
    group = d['domain']
    if group in ('speech', 'speech2'):   # speech papers are cited less: lower bar, more per venue-year
        thr, top = min(200, 20 * age), 25
    elif group in ('vision2', 'nlp2', 'ml2', 'other'):   # second wave of venues
        thr, top = min(500, 50 * age), 10
    else:
        thr, top = min(600, 60 * age), 10   # 2025: 60, 2023: 180, 2020: 360, older: 600
    n = 0
    for p in d['papers']:
        c = p.get('citationCount') or 0
        if c < thr or n >= top: continue
        ax = (p.get('externalIds') or {}).get('ArXiv')
        if norm(p['title']) in have_t or (ax and ax in have_a):
            n += 1; continue   # already have it: it still counts toward this venue-year's top N
        dom = {'speech2': 'speech', 'nlp2': 'nlp', 'vision2': 'vision', 'ml2': 'auto', 'other': 'auto'}.get(d['domain'], d['domain'])
        items.append({'key': f"h{dom[:2]}{len(items):04d}", 'domain': dom, 'title_hint': p['title'],
                           'year': d['year'], 'arxiv': ax, 'venue_hint': f"{d['venue']} {d['year']}",
                           'citations_s2': c, 'source': 'semantic-scholar top-cited'})
        have_t.add(norm(p['title'])); n += 1; added += 1
if isinstance(q, dict): q['_note'] = q['_note'].split(' HARVEST:')[0] + (" HARVEST: items with source 'semantic-scholar top-cited' come from real per-venue citation rankings;"
  " SKIP them if off-topic for speech/NLP/vision (e.g. medical imaging at ICASSP) or a dataset/benchmark-only paper without an idea worth explaining."
  " domain 'auto' = decide speech/nlp/vision yourself.")
json.dump(q, open('data/queue_backlog.json', 'w'), indent=1)
print('added', added, 'backlog now', len(items))
