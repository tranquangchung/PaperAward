import json

P = "data/papers/speech/wavtokenizer-iclr2025.json"
d = json.load(open(P))

step1 = d["walkthrough"][0]
old = "so one second becomes 40 or 75 frames"
new = "so one second becomes 75 or 40 frames"
assert old in step1["detail"], old
step1["detail"] = step1["detail"].replace(old, new)

with open(P, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("OK: 1 fix applied")