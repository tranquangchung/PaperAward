#!/usr/bin/env python3
"""For each backlog item key given as argv, query OpenAlex and print best OA pdf_url."""
import json, sys, time, urllib.parse, urllib.request

b = json.load(open('data/queue_backlog.json'))['items']
want = set(sys.argv[1:])
out = {}
for e in b:
    if e['key'] not in want:
        continue
    q = urllib.parse.quote(e['title_hint'][:70])
    url = (f"https://api.openalex.org/works?filter=title.search:{q}"
           "&select=id,doi,title,publication_year,open_access,best_oa_location"
           "&per-page=3")
    try:
        with urllib.request.urlopen(url, timeout=25) as r:
            d = json.load(r)
    except Exception as ex:
        print(e['key'], 'ERR', ex)
        continue
    hits = d.get('results', [])
    line = [e['key'], e['title_hint'][:45], f"({len(hits)} hits)"]
    for w in hits[:2]:
        oa = w.get('open_access', {})
        bo = w.get('best_oa_location') or {}
        line.append(f"[{w.get('publication_year')} oa={oa.get('is_oa')} pdf={bo.get('pdf_url')}]")
    print(' '.join(line))
    time.sleep(0.3)