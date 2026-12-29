#!/usr/bin/env python3
"""Review fixes for data/papers/speech/ctc-icml2006.json (review 2026-12-26).

Facts checked against .cache/texts/ctc-icml2006.txt (full paper text):
- Paper Sec 3.2: prefix search "At every iteration the extensions of the most
  probable remaining prefix are explored. Search ends when a single labelling
  (here 'XY') is more probable than any remaining prefix." -- it is a
  best-first search, NOT a width-limited beam, and extension is per-iteration,
  not per-frame. Sec 3.2 heuristic: output cut into sections at boundaries
  where blank probability is above a threshold; each section decoded
  separately (threshold 99.99% per Sec 5.2, line "bily threshold was set at
  99.99%").
- Training objective: OML(S, N_w) = -sum ln p(z|x) maximises the log
  likelihood of the TARGET LABELLINGS; N_w denotes the network (weights),
  not a count of training pairs.
- Fig 3 caption: "Forward variables are updated in the direction of the
  arrows, and backward variables are updated against them." The PNG (viewed)
  is one lattice split by an ellipsis; both halves draw forward-time arrows,
  so "left panel alpha / right panel beta" is not what the figure shows.
"""
import json, os, re, sys, tempfile

PATH = "data/papers/speech/ctc-icml2006.json"

with open(PATH, encoding="utf-8") as f:
    d = json.load(f)

# ---------------- guards (asserted BEFORE any edit) ----------------
m = d["method"]
G_OLD_NW = "Training maximizes the log-probabilities of all $N_w$ training pairs"
G_OLD_PS = ("**Prefix search** decodes instead over prefixes of the labelling: it maintains a beam "
            "of candidate prefix/blank-state pairs, extends them frame by frame, and only commits a "
            "label once its accumulated probability exceeds a threshold (the blank probability "
            "threshold was set at 99.99% in the experiments).")
assert m.count(G_OLD_NW) == 1, "method N_w anchor"
assert m.count(G_OLD_PS) == 1, "method prefix-search anchor"
assert m.count("$N_w$") == 1, "N_w appears once"

gl = [g for g in d["glossary"] if g["term"] == "Prefix search"]
assert len(gl) == 1, "glossary prefix search"
G_OLD_GL = ("Beam decoder over label prefixes with blank states; emits a label only past a "
            "probability threshold (blank threshold 99.99%). Better LER than best path.")
assert gl[0]["explanation"] == G_OLD_GL, "glossary explanation mismatch"

wl = [w for w in d["walkthrough"]
      if "grow label prefixes with a beam" in w["what"]]
assert len(wl) == 1, "walkthrough step"
G_OLD_WT = ("at test time grow label prefixes with a beam, blank threshold 99.99%.")
assert wl[0]["what"].count(G_OLD_WT) == 1, "walkthrough what"

tk = [t for t in d["results_takeaways"]
      if t["claim"] == "Prefix search beats best-path decoding."]
assert len(tk) == 1, "takeaway"
G_OLD_TK = "so the decoder explores label prefixes with a beam instead."
assert tk[0]["evidence"].count(G_OLD_TK) == 1, "takeaway evidence"

sc = [q for q in d["self_check"] if q["q"].startswith("Why is prefix-search")]
assert len(sc) == 1, "self_check"
G_OLD_SC = ("Prefix search keeps a beam of candidate label prefixes and only commits a label once "
            "its probability is high (blank threshold 99.99%), improving LER from 31.47% to 30.51% "
            "on TIMIT.")
assert sc[0]["a"].count(G_OLD_SC) == 1, "self_check a"

kw = [k for k in d["keywords"] if k["term"] == "prefix search"]
assert len(kw) == 1, "keyword prefix search"
assert kw[0]["meaning"] == "beam decoder over label prefixes, better than best path", "keyword meaning"

rt = d["results_table"]["rows"]
row = ["CTC (prefix search)", "30.51 ± 0.19", "beam decoding over label prefixes"]
assert rt.count(row) == 1, "results_table row"

f3 = [p for p in d["paper_figures"] if p["file"].endswith("fig3.png")]
assert len(f3) == 1, "fig3"
G_OLD_F3 = ("State lattice for label ‘CAT’ with blanks: black = label, white = blank. Arrows show "
            "allowed jumps; left panel updates α forward in time, right panel β backward; "
            "unconnected circles get zero probability.")
assert f3[0]["what_to_see"] == G_OLD_F3, "fig3 what_to_see mismatch"

# ---------------- edits ----------------
NEW_NW = "Training maximizes the log-probability of each target labelling"
m = m.replace(G_OLD_NW, NEW_NW)

NEW_PS = ("**Prefix search** decodes instead over prefixes of the labelling: at every iteration it "
          "explores the extensions of the most probable remaining prefix, and the search ends as "
          "soon as a single labelling is more probable than any remaining prefix. In practice the "
          "output is cut into sections at boundaries where the blank probability is above a "
          "threshold (99.99% in the experiments), and each section is decoded separately.")
m = m.replace(G_OLD_PS, NEW_PS)
d["method"] = m

gl[0]["explanation"] = ("Best-first decoder over label prefixes: extends the most probable prefix "
                        "each iteration, ends when one labelling beats all remaining prefixes. "
                        "Better LER than best path.")

wl[0]["what"] = wl[0]["what"].replace(
    G_OLD_WT,
    "at test time extend the most probable label prefix until one labelling beats all remaining "
    "prefixes (blank threshold 99.99%).")

tk[0]["evidence"] = tk[0]["evidence"].replace(
    G_OLD_TK, "so the decoder explores label prefixes best-first instead.")

sc[0]["a"] = sc[0]["a"].replace(
    G_OLD_SC,
    "Prefix search keeps extending the most probable prefix and stops once one labelling is more "
    "probable than any remaining prefix, improving LER from 31.47% to 30.51% on TIMIT.")

kw[0]["meaning"] = "best-first decoder over label prefixes, better than best path"

rt[rt.index(row)][2] = "best-first search over label prefixes"

f3[0]["what_to_see"] = ("State lattice for label ‘CAT’ with blanks: rows C, A, T across time steps, "
                        "middle times elided; black = label, white = blank. Arrows show allowed "
                        "transitions — forward variables update along them, backward against. "
                        "Unreachable states get zero probability.")

# ---------------- leftover scan ----------------
blob = json.dumps(d, ensure_ascii=False)
for bad in ["beam", "Beam", "frame by frame", "$N_w$ training pairs",
            "left panel", "right panel"]:
    assert bad not in blob, f"leftover: {bad}"

# ---------------- word-count report for capped fields ----------------
def words(s):
    return len(re.findall(r"\S+", s))
print("method words:", words(d["method"]), "(cap >=600)")
for w in d["walkthrough"]:
    n = words(w["what"])
    if n > 30:
        print("WARN walkthrough what >30:", n, w["title"])
for g in d["glossary"]:
    n = words(g["explanation"])
    if n > 40:
        print("WARN glossary >40:", n, g["term"])
for k in d["keywords"]:
    n = words(k["meaning"])
    if n > 15:
        print("WARN keyword meaning >15:", n, k["term"])

# ---------------- atomic write ----------------
fd, tmp = tempfile.mkstemp(dir=os.path.dirname(PATH), suffix=".tmp")
with os.fdopen(fd, "w", encoding="utf-8") as f:
    f.write(json.dumps(d, indent=2, ensure_ascii=False) + "\n")
os.replace(tmp, PATH)
print("OK: wrote", PATH)