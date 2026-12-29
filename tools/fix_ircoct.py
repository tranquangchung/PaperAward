import json

P = "data/papers/nlp/ircoct-multiqa-acl2023.json"
with open(P) as f:
    d = json.load(f)

# Fix A: K symbol meaning (parsed strings have single backslashes)
eq = None
for e in d["key_equations"]:
    for s in e.get("symbols", []):
        if s.get("symbol") == "K" and r"$\{5,7,9,11,13,15\}$" in s.get("meaning", ""):
            s["meaning"] = s["meaning"].replace(r"$\{5,7,9,11,13,15\}$", r"$\{2,4,6,8\}$")
            eq = s
assert eq is not None, "K symbol fix target not found"

# Fix B: takeaway 1 claim overclaim
n = 0
for t in d["results_takeaways"]:
    if "every dataset and model" in t["claim"]:
        t["claim"] = ("Interleaving wins on recall everywhere, and on QA for all "
                      "but two settings: GPT3-on-IIRC and 0.2B MuSiQue")
        n += 1
assert n == 1, f"takeaway 1 matches: {n}"

# Fix C: takeaway 2 source Figure 9 -> Figures 8, 9 (0.2B recall claim is Fig 8)
n = 0
for t in d["results_takeaways"]:
    if "Small models" in t["claim"] and t.get("source") == "Figure 9":
        t["source"] = "Figures 8, 9"
        n += 1
assert n == 1, f"takeaway 2 source matches: {n}"

# Fix D: "halves hallucinated facts" -> scoped to HotpotQA (tldr + figure caption)
cnt = 0

def walk(o):
    global cnt
    if isinstance(o, str):
        if "and halves hallucinated facts" in o:
            cnt += 1
            return o.replace("and halves hallucinated facts",
                             "and halves hallucinations on HotpotQA")
        return o
    if isinstance(o, list):
        return [walk(x) for x in o]
    if isinstance(o, dict):
        return {k: walk(v) for k, v in o.items()}
    return o

d = walk(d)
assert cnt == 2, f"halves occurrences: {cnt}"

with open(P, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("OK: 4 fixes applied")