import json

P = "data/papers/vision/fcos-iccv2019.json"
d = json.load(open(P))
n = 0

def rep_in_method(old, new):
    global n
    m = d["method"]
    assert old in m, f"method NOT FOUND: {old[:80]!r}"
    d["method"] = m.replace(old, new)
    n += 1

rep_in_method("for P2 through P7", "for P3 through P7")

# (b) level-bound tuple indices m_0..m_6 -> m_2..m_7 (equation latex + symbol)
eq_fixed = 0
for e in d["key_equations"]:
    if r"(m_0, m_1, \ldots, m_6)" in e["latex"]:
        e["latex"] = e["latex"].replace(
            r"(m_0, m_1, \ldots, m_6)", r"(m_2, m_3, \ldots, m_7)")
        eq_fixed += 1
assert eq_fixed == 1, f"equation tuple fixes: {eq_fixed}"
n += 1
sym_fixed = 0
for e in d["key_equations"]:
    for s in e.get("symbols", []):
        desc = s.get("meaning", "")
        if r"(m_0, \ldots, m_6)" in desc:
            s["meaning"] = desc.replace(r"(m_0, \ldots, m_6)", r"(m_2, \ldots, m_7)")
            sym_fixed += 1
        sym = s.get("symbol", "")
        if sym == r"(m_0, \ldots, m_6)":
            s["symbol"] = r"(m_2, \ldots, m_7)"
            sym_fixed += 1
assert sym_fixed >= 1, f"symbol tuple fixes: {sym_fixed}"
n += 1

# (d) walkthrough step 7: 41.5 beats 39.1, not "matches"
steps = d["walkthrough"] if isinstance(d["walkthrough"], list) else d["walkthrough"]["steps"]
done7 = 0
for st in steps:
    w = st.get("what", "")
    if "Matches RetinaNet at the same backbone" in w:
        st["what"] = w.replace("Matches RetinaNet", "Beats RetinaNet")
        done7 += 1
assert done7 == 1, done7
n += 1

# (e) Table 5 caption: +2.4 pairs with 41.5 vs 39.1; 43.2 beats FSAF 42.9
t5 = 0
for t in d["results_tables"]:
    if t.get("source") == "Table 5" and "43.2 AP (+2.4" in t["caption"]:
        t["caption"] = ("COCO test-dev, single model, single scale. FCOS with ResNet-101-FPN "
                        "reaches 41.5 AP, +2.4 over RetinaNet at 39.1 with the same backbone; "
                        "FCOS with ResNeXt-64x4d-101-FPN reaches 43.2 and 44.7 with improvements, "
                        "surpassing CornerNet (40.5) and FSAF (42.9) with far less design complexity.")
        t5 += 1
assert t5 == 1, t5
n += 1

# (e2) metrics context: same-backbone pairing is 41.5 vs 39.1
mc = d["metrics"][0]
old_ctx = ("FCOS reaches 44.7 on test-dev (ResNeXt-64x4d-101-FPN w/ improvements) "
           "vs RetinaNet 39.1 at the same backbone")
new_ctx = ("FCOS reaches 44.7 on test-dev (ResNeXt-64x4d-101-FPN w/ improvements); "
           "at the same ResNet-101-FPN backbone FCOS reaches 41.5 vs RetinaNet 39.1")
assert old_ctx in mc["context"], "metrics context NOT FOUND"
mc["context"] = mc["context"].replace(old_ctx, new_ctx)
n += 1

# (f) Table 6 caption: 52.8 is WITH center-ness; 60.3 is AR1000
t6 = 0
for t in d["results_tables"]:
    cap = t.get("caption", "")
    if "AR100 rises 44.7 to 52.8" in cap:
        t["caption"] = ("Swapping the RPN for FCOS positives in a two-stage Faster R-CNN "
                        "(ResNet-50 backbone). FCOS locations are fewer (~66K vs ~200K) and "
                        "higher recall: AR100 rises 44.7 to 48.0 without center-ness and to "
                        "52.8 with it; AR1000 rises 56.9 to 60.3 (+8.1 AR100, +3.4 AR1000).")
        t6 += 1
assert t6 == 1, t6
n += 1

json.dump(d, open(P, "w"), indent=2, ensure_ascii=False)
open(P, "a").write("\n")
print(f"applied {n} fixes")