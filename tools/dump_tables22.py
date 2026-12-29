#!/usr/bin/env python3
"""Dump results_table caption/columns + experiments digest for my 22 papers. Read-only."""
import json, sys

IDS = """adam-iclr2015 yolo-cvpr2016 resnet-cvpr2016 star-icassp2024 effuse-interspeech2024
nsa-acl2025 cogen-emnlp2024 aya-acl2024 bahdanau-iclr2015 seq2seq-nips2014 3dgs-siggraph2023
bpe-acl2016 roformer-arxiv2021 chinchilla-arxiv2022 tacotron-interspeech2017 encodec-arxiv2022
mae-cvpr2022 clip-icml2021 vits-icml2021 naturalspeech2-iclr2024 data2vec-icml2022 lora-iclr2022""".split()
CAT = {}
for cid in IDS:
    import glob
    hits = glob.glob(f"data/papers/*/{cid}.json")
    CAT[cid] = hits[0] if hits else None

for cid in IDS:
    path = CAT.get(cid)
    if not path:
        print(f"!! {cid}: FILE NOT FOUND")
        continue
    d = json.load(open(path))
    rt = d.get("results_tables")
    if rt:
        print(f"{cid}: tables:{len(rt)} -> " + " | ".join(t.get("caption", "?")[:60] for t in rt))
        continue
    rt1 = d.get("results_table")
    if not rt1:
        print(f"{cid}: NO TABLE AT ALL")
        continue
    cap = rt1.get("caption", "?")
    cols = rt1.get("columns", [])
    rows = rt1.get("rows", [])
    src = rt1.get("source", "?")
    print(f"{cid}: SINGLE | {cap[:80]} | cols={cols} | {len(rows)} rows | src={src}")
    ex = d.get("experiments")
    if isinstance(ex, str):
        print(f"   experiments ({len(ex.split())}w): {ex[:220]}")
    elif isinstance(ex, dict):
        print(f"   experiments keys: {list(ex.keys())}")
    print()