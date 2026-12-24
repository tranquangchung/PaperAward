#!/usr/bin/env python3
"""Append the must_read block (and closing brace) to the 10 new paper JSON files."""
import json

MAP = {
    'deep-speech-2-arxiv2015': '1512.02595',
    'wavenet-arxiv2016': '1609.03499',
    'rnn-t-arxiv2012': '1211.3711',
    'tacotron-interspeech2017': '1703.10135',
    'fastspeech2-iclr2021': '2006.04558',
    'ecapa-tdnn-interspeech2020': '2005.07143',
    'soundstream-taslp2022': '2107.03312',
    'encodec-arxiv2022': '2210.13438',
    'audiolm-arxiv2022': '2209.03143',
    'vall-e-arxiv2023': '2301.02111',
}

cites = {}
for line in open('.cache/citations.txt'):
    line = line.strip()
    if line:
        aid, cnt = line.split('\t')
        cites[aid] = int(cnt)

reasons = {}
for line in open('.cache/must_read_reasons.txt'):
    line = line.rstrip('\n')
    if line.strip():
        aid, reason = line.split('\t')
        reasons[aid] = reason

for pid, aid in MAP.items():
    path = f'data/papers/speech/{pid}.json'
    txt = open(path).read().rstrip()
    if txt.endswith('}'):
        print('SKIP (already closed):', pid)
        continue
    mr = {
        'reason': reasons[aid],
        'citations': cites[aid],
        'citations_source': f'https://api.semanticscholar.org/graph/v1/paper/arXiv:{aid}?fields=citationCount',
        'checked': '2026-12-24',
    }
    out = txt + ',\n  "must_read": ' + json.dumps(mr, ensure_ascii=False) + '\n}\n'
    with open(path, 'w') as f:
        f.write(out)
    print('DONE', pid, cites[aid])