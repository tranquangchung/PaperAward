#!/usr/bin/env python3
"""Diagnostic: why do these 5 paper files fail byte-exact round-trip?"""
import json

FILES = [
    "data/papers/vision/gan-neurips2014.json",
    "data/papers/nlp/seq2seq-nips2014.json",
    "data/papers/vision/batchnorm-icml2015.json",
    "data/papers/nlp/glove-emnlp2014.json",
    "data/papers/nlp/luong-attention-emnlp2015.json",
]
for path in FILES:
    with open(path, encoding="utf-8") as f:
        raw = f.read()
    data = json.loads(raw)
    rt = json.dumps(data, indent=2, ensure_ascii=False) + "\n"
    i = next((k for k in range(min(len(raw), len(rt))) if raw[k] != rt[k]),
             min(len(raw), len(rt)))
    print(f"== {path}: len raw={len(raw)} rt={len(rt)} first diff @ {i}")
    print(f"   raw[{max(0,i-40)}:{i+40}] = {raw[max(0,i-40):i+40]!r}")
    print(f"   rt [{max(0,i-40)}:{i+40}] = {rt[max(0,i-40):i+40]!r}")
    print(f"   ends: raw={raw[-20:]!r} rt={rt[-20:]!r}")
    esc = chr(92) + "u" in raw
    print(f"   has unicode escapes: {esc}")