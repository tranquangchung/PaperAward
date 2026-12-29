"""Verbatim caption check for finqa-emnlp2021.json (ligature+quote folded, letter-only)."""
import json, re

d = json.load(open('data/papers/nlp/finqa-emnlp2021.json'))
txt = open('.cache/2109.00122.txt', errors='replace').read()
for a, b in [('ﬂ', 'fl'), ('ﬁ', 'fi'), ('ﬀ', 'ff'), ('ﬃ', 'ffi'), ('ﬄ', 'ffl'),
             ('“', '"'), ('”', '"'), ('‘', "'"), ('’', "'")]:
    txt = txt.replace(a, b)
flat = re.sub(r'\s+', ' ', txt).lower()

def letters(s):
    return re.sub(r'[^a-z]', '', s.lower())

flatL = letters(flat)
for fig in d['paper_figures']:
    cap = fig['caption']
    # check the full caption (minus leading "Figure N:") and the body separately
    body = re.sub(r'^Figure \d+:\s*', '', cap)
    ok_full = letters(flat) and letters(cap) in flatL
    ok_body = letters(body) in flatL
    print(fig['file'], 'FULL' if ok_full else ('BODY-ONLY' if ok_body else 'MISS'),
          '| head:', body[:60])