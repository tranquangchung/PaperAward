import json

p = "data/papers/nlp/scierc-emnlp2018.json"
d = json.load(open(p))
figs = d["paper_figures"]

# Visual identification vs the paper: entry0=real Fig2, entry1=real Fig3,
# entry2=real Fig4, entry3=real Fig8, entry4=real Fig10 (Appendix B).
fixes = [(0, "Figure 1", "Figure 2"), (1, "Figure 2", "Figure 3"),
         (2, "Figure 3", "Figure 4"), (3, "Figure 4", "Figure 8"),
         (4, "Figure 5", "Figure 10")]
for i, old, new in fixes:
    assert figs[i]["label"] == old, f"entry{i}: {figs[i]['label']!r} != {old!r}"
    figs[i]["label"] = new

open(p, "w").write(json.dumps(d, indent=2, ensure_ascii=False) + chr(10))
print("labels fixed:", [f["label"] for f in figs])