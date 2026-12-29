#!/usr/bin/env python3
"""Wrap raw math tokens in $...$ inside alibi-iclr2022 paper_figures ONLY.

Splice-replaces just the paper_figures array in the raw JSON text; every other
byte of the file is preserved. Aborts if any replacement target is missing or
non-unique within the array.
"""
import json, sys

PATH = "data/papers/nlp/alibi-iclr2022.json"

raw = open(PATH, encoding="utf-8").read()
i = raw.index('"paper_figures"')
j = raw.index("[", i)
pf, end = json.JSONDecoder().raw_decode(raw, j)

def sub(entry_label, field, old, new):
    hits = [e for e in pf if e["label"] == entry_label]
    assert len(hits) == 1, f"{entry_label}: {len(hits)} entries"
    e = hits[0]
    assert e[field].count(old) == 1, f"{entry_label}.{field}: {e[field].count(old)!r} for {old!r}"
    e[field] = e[field].replace(old, new)

sub("Figure 3", "what_to_see", "(qi·kj)", r"($q_i \cdot k_j$)")
sub("Figure 3", "what_to_see", "(·m)", r"($\cdot m$)")
sub("Figure 3", "caption", "(qi · kj, left)", r"($q_i \cdot k_j$, left)")
sub("Figure 3", "caption", "m is a head-specific", "$m$ is a head-specific")
sub("Figure 3", "caption", "setting m values", "setting $m$ values")
sub("Figure 1", "what_to_see", "L=512 (left) or L=1024 (right)",
    "$L = 512$ (left) or $L = 1024$ (right)")
sub("Figure 1", "caption", "L = 512 (left) or L = 1,024 (right)",
    "$L = 512$ (left) or $L = 1,024$ (right)")
sub("Figure 6", "what_to_see", "for L=512", "for $L = 512$")
sub("Figure 6", "caption", "(with both L = 512 and 1024)", "(with both $L = 512$ and 1024)")
sub("Figure 6", "caption", "around 2L but", "around $2L$ but")

for e in pf:
    if e["label"] == "Figure 2":
        assert e["section"] == "method"
        e["section"] = "results"

new_val = json.dumps(pf, ensure_ascii=False, indent=2)
out = raw[:j] + new_val + raw[end:]
json.loads(out)  # validity check
open(PATH, "w", encoding="utf-8").write(out)
print("OK: paper_figures fixed in place,", len(pf), "entries")