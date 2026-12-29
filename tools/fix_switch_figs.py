#!/usr/bin/env python3
"""Trim over-length what_to_see fields and fix invalid section in
switch-transformers-jmlr2022 paper_figures ONLY (splice-replace that array)."""
import json

PATH = "data/papers/nlp/switch-transformers-jmlr2022.json"

raw = open(PATH, encoding="utf-8").read()
i = raw.index('"paper_figures"')
j = raw.index("[", i)
pf, end = json.JSONDecoder().raw_decode(raw, j)

def sub(entry_label, field, old, new):
    hits = [e for e in pf if e["label"] == entry_label]
    assert len(hits) == 1, f"{entry_label}: {len(hits)} entries"
    e = hits[0]
    assert e[field].count(old) == 1, f"{entry_label}.{field}: missing {old!r}"
    e[field] = e[field].replace(old, new)

sub("Figure 1", "what_to_see",
    "The paper's claim in two panels: left, test loss keeps falling as experts double from 1 to 256 at equal compute; right, every Switch expert-count curve (16e-128e) sits above the dense T5-Base curve on negative log perplexity per training step.",
    "Two panels: left, test loss keeps falling as experts double from 1 to 256 at equal compute; right, every Switch curve (16e-128e) sits above dense T5-Base on negative log perplexity per training step.")
sub("Figure 2", "what_to_see",
    "A Switch encoder block: the dense FFN (light blue region) is replaced by four FFN experts plus a green Router; the words 'More' and 'Parameters' are each routed (solid arrows) to a single expert, and the dotted paths show the router gate multiplying the selected expert's output.",
    "Switch encoder block: dense FFN (light blue) becomes four FFN experts plus a green Router; the word 'More' routes (solid arrow) to one expert, and dotted paths show the gate scaling the selected expert's output.")
sub("Figure 5", "what_to_see",
    "The headline speed result on a wall-clock axis: the horizontal double arrow marks where Switch-Base (64e) and T5-Base cross the same quality - Switch gets there at ~50 units of time, T5-Base needs ~350, the labeled 7x speedup.",
    "Wall-clock speed result: the horizontal double arrow marks where Switch-Base (64e) and T5-Base reach the same quality - Switch at ~50 time units, T5-Base ~350, the labeled 7x speedup.")
sub("Figure 9", "what_to_see",
    "The parallelism zoo on 4x4 core grids: data, model, model+data, expert+data, and expert+model+data - how weights (top) and token batches (bottom) are split. Expert+data gives each core whole experts, which is why 1.6T parameters fit without model parallelism.",
    "Partitioning zoo on 4x4 core grids: data, model, model+data, expert+data, expert+model+data - how weights (top) and token batches (bottom) split. Expert+data gives each core whole experts, letting 1.6T parameters fit without model parallelism.")
for e in pf:
    if e["label"] == "Figure 9":
        assert e["section"] == "story"
        e["section"] = "method"

for e in pf:
    assert len(e["what_to_see"].split()) <= 35, (e["label"], len(e["what_to_see"].split()))
    assert e["section"] in ("idea", "method", "results"), e["label"]

new_val = json.dumps(pf, ensure_ascii=False, indent=2)
out = raw[:j] + new_val + raw[end:]
json.loads(out)
open(PATH, "w", encoding="utf-8").write(out)
print("OK: switch paper_figures fixed,", len(pf), "entries")