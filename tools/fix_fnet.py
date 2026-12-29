import json

path = "data/papers/nlp/fnet-naacl2022.json"
with open(path, encoding="utf-8") as f:
    d = json.load(f)

imp = d["impact"]
old = "theSynthesizer family"
assert old in imp, "typo fragment not found in impact"
d["impact"] = imp.replace(old, "the Synthesizer family")

with open(path, "w", encoding="utf-8") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("fixed impact typo")