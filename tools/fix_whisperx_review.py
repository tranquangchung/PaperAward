"""Review fixes for data/papers/speech/whisperx-interspeech2023.json (paper #32).

Verified against .cache/texts/whisperx-interspeech2023.txt:
- Tables 3/4 missing rows: a Qwen worker added them between review passes;
  here we only VERIFY they are present and correct (idempotent).
- key_equations[3] symbol meaning has unicode math chars -> LaTeX.
- key_equations[4] symbol meaning has unicode subscript j -> LaTeX.
- toy_example window "22.5 s mark" contradicts the paper's stated
  [1/2|A_train|, |A_train|] restriction (and the 27/18/10 s chunks)
  -> window [15 s, 30 s] of the 45 s segment.
- method claims the [half, full] restriction follows "therefore" from the
  Listing-1 formula, which does not hold (pdx = i + L//2 with i = start+L
  gives [1.5L, 2L]); the restriction is the paper's prose claim -> attribute
  it to the paper instead of deriving it.
"""
import json
import os
import tempfile

P = "data/papers/speech/whisperx-interspeech2023.json"

with open(P, encoding="utf-8") as f:
    d = json.load(f)

# --- 1/2. verify tables already carry the rows the paper shows --------------
t3 = d["results_tables"][1]
assert ["VAD-CM15", "32", "-", "7.9x", "-", "-"] in t3["rows"], t3["rows"]
assert len(t3["rows"]) == 6, len(t3["rows"])

t4 = d["results_tables"][2]
for row in [
    ["base.en", "Large_960h", "84.9", "56.6", "93.1", "62.9"],
    ["small.en", "Large_960h", "84.6", "55.7", "94.0", "64.9"],
    ["small.en", "VoxPopuli", "87.7", "61.2", "84.7", "56.3"],
]:
    assert row in t4["rows"], row
assert len(t4["rows"]) == 9, len(t4["rows"])

# --- 3/4. unicode math chars in symbol meanings -----------------------------
s3 = d["key_equations"][3]["symbols"][0]
if s3["meaning"] == "phoneme classes present in transcript 𝒯ᵢ":
    s3["meaning"] = "phoneme classes present in transcript $\\mathcal{T}_i$"
assert s3["meaning"] == "phoneme classes present in transcript $\\mathcal{T}_i$", s3
s4 = d["key_equations"][4]["symbols"][1]
if s4["meaning"] == "first and last phoneme of wⱼ":
    s4["meaning"] = "first and last phoneme of $w_j$"
assert s4["meaning"] == "first and last phoneme of $w_j$", s4

# --- 5. toy_example window fix ----------------------------------------------
te = d["toy_example"]
old = "min-cut searches the window from its 22.5 s mark onward and splits at 27 s"
new = "min-cut searches the window from its 15 s mark to its 30 s mark and splits at 27 s"
if old in te:
    te = te.replace(old, new)
assert "22.5" not in te and new in te, te
assert len(te.split()) <= 150, len(te.split())
d["toy_example"] = te

# --- 6. method: attribution instead of false derivation ----------------------
meth = d["method"]
assert isinstance(meth, str)
old_m = "The cut is therefore restricted to lie between half and the full training duration into the segment"
new_m = "The paper states the cut is restricted to lie between half and the full training duration into the segment"
if old_m in meth:
    meth = meth.replace(old_m, new_m)
assert new_m in meth
assert len(meth.split()) >= 600
d["method"] = meth

# --- leftover scan -----------------------------------------------------------
blob = json.dumps(d, ensure_ascii=False)
for bad in ["𝒯", "ᵢ", "ⱼ", "22.5"]:
    assert bad not in blob, bad

# --- atomic write -------------------------------------------------------------
fd, tmp = tempfile.mkstemp(dir=os.path.dirname(P), suffix=".tmp")
with os.fdopen(fd, "w", encoding="utf-8") as f:
    f.write(json.dumps(d, indent=2, ensure_ascii=False) + "\n")
os.replace(tmp, P)
print("OK: fixes written to", P)