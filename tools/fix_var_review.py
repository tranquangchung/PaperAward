#!/usr/bin/env python3
"""Fix key_equations symbol markup + mixed phi/arrow math prose in var-neurips2024.json
(SPEC_V2 'SYMBOLS ARE LaTeX' line 127; math-in-dollars rule)."""
import json, os, tempfile

P = "data/papers/vision/var-neurips2024.json"
d = json.load(open(P, encoding="utf-8"))

def sub_sym(eq_idx, old, new):
    syms = d["key_equations"][eq_idx]["symbols"]
    hit = [s for s in syms if s["symbol"] == old]
    assert len(hit) == 1, f"eq{eq_idx}: expected exactly one {old!r}, got {len(hit)}"
    hit[0]["symbol"] = new

# eq 0 (next-scale factorization, Eq. 6): match the latex field notation
sub_sym(0, "r_k", "r_{k}")
sub_sym(0, "p(r_k | ·)", "p(r_{k} \\mid \\cdot)")
# eq 1 (residual update): latex field uses \phi_{k}
sub_sym(1, "φ_k", "\\phi_{k}")

def sub_str(field, old, new):
    v = d[field]
    assert v.count(old) == 1, f"{field}: expected 1 occurrence of {old!r}, got {v.count(old)}"
    d[field] = v.replace(old, new)

# prose spots: unicode phi and arrows outside/broken-in $...$
n_exp = 0
for e in d["key_equations"]:
    if "φ$_k$" in e.get("explanation", ""):
        e["explanation"] = e["explanation"].replace("φ$_k$", "$\\phi_k$")
        n_exp += 1
assert n_exp == 1, f"expected 1 explanation fix, got {n_exp}"
walk = d["walkthrough"]
old216 = "Each scale quantizes the leftover features: f ← f − φ_k(lookup(Z, $r_k))$."
new216 = "Each scale quantizes the leftover features: $f \\leftarrow f - \\phi_k(\\mathrm{lookup}(Z, r_k))$."
hits = [s for s in walk if s.get("what") == old216]
assert len(hits) == 1, f"walkthrough: expected 1 step with old what, got {len(hits)}"
hits[0]["what"] = new216
assert len(new216.split()) <= 30, "walkthrough what over 30w"

toy = d["toy_example"]
assert toy.count("f ← f − φ$_k(z_k)$") == 1
d["toy_example"] = toy.replace("f ← f − φ$_k(z_k)$", "$f \\leftarrow f - \\phi_k(z_k)$")

sc = d["self_check"]
old505 = "f ← f − φ$_k(z_k)$"
new505 = "$f \\leftarrow f - \\phi_k(z_k)$"
n = 0
for s in sc:
    if old505 in s.get("a", ""):
        s["a"] = s["a"].replace(old505, new505)
        n += 1
assert n == 1, f"self_check: expected 1 with old substring, got {n}"

blob = json.dumps(d, ensure_ascii=False)
for bad in ["φ", "←", "p(r_k | ·)"]:
    assert bad not in blob, f"leftover {bad!r}"

os.makedirs(os.path.dirname(P), exist_ok=True)
fd, tmp = tempfile.mkstemp(dir=os.path.dirname(P), suffix=".tmp")
with os.fdopen(fd, "w", encoding="utf-8") as fh:
    json.dump(d, fh, indent=2, ensure_ascii=False)
    fh.write("\n")
os.replace(tmp, P)
print("OK: 3 symbols + 4 prose math spots fixed")