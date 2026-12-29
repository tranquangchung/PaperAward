#!/usr/bin/env python3
"""Harvest top-cited papers per venue/year from Semantic Scholar bulk search.
Writes .cache/harvest/<venue>-<year>.json (raw) — resumable, polite backoff."""
import json, os, sys, time, urllib.request, urllib.parse
OUT = os.path.join(os.path.dirname(__file__), '..', '.cache', 'harvest')
VENUES = {'speech': ['Interspeech', 'ICASSP', 'IEEE/ACM Transactions on Audio, Speech, and Language Processing'],
          'nlp': ['ACL', 'EMNLP', 'NAACL', 'Transactions of the Association for Computational Linguistics'],
          'vision': ['CVPR', 'ICCV', 'ECCV'],
          'ml': ['NeurIPS', 'ICML', 'ICLR'],
          # added 2026-12-26 (owner: CORE/CCF top AI, CV, ML venues; no paper limit; quality "other" papers welcome)
          'speech2': ['ASRU', 'SLT', 'Speech Communication', 'Computer Speech & Language'],
          'nlp2': ['COLING', 'EACL', 'CoNLL', 'Computational Linguistics'],
          'vision2': ['BMVC', 'WACV', 'ACCV', 'IEEE Transactions on Pattern Analysis and Machine Intelligence',
                      'International Journal of Computer Vision', 'IEEE Transactions on Image Processing', 'MICCAI'],
          'ml2': ['AAAI', 'IJCAI', 'ECAI', 'AISTATS', 'UAI', 'COLT', 'Journal of Machine Learning Research',
                  'Artificial Intelligence', 'IEEE Transactions on Neural Networks and Learning Systems'],
          'other': ['KDD', 'SIGIR', 'WWW', 'SIGGRAPH', 'ICRA', 'IROS', 'Robotics: Science and Systems', 'CoRL']}
FIELDS = 'title,externalIds,citationCount,year,venue,publicationVenue'
def get(url):
    for i in range(12):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'paper-harvester/0.1'})
            return json.load(urllib.request.urlopen(req, timeout=30))
        except Exception as e:
            time.sleep(min(60, 5 * (i + 1)))
    return None
for dom, vs in VENUES.items():
    for v in vs:
        for y in list(range(2020, 2027)) + list(range(2012, 2020)):
            fn = os.path.join(OUT, f"{dom}--{v.replace('/', '_')[:40]}--{y}.json")
            if os.path.exists(fn): continue
            q = urllib.parse.urlencode({'query': '*', 'venue': v, 'year': y,
                                        'sort': 'citationCount:desc', 'fields': FIELDS})
            d = get('https://api.semanticscholar.org/graph/v1/paper/search/bulk?' + q)
            if d is None: print('FAIL', v, y, flush=True); continue
            top = (d.get('data') or [])[:40]
            json.dump({'domain': dom, 'venue': v, 'year': y, 'papers': top}, open(fn, 'w'))
            print(dom, v, y, len(top), top[0]['citationCount'] if top else 0, flush=True)
            time.sleep(4)
