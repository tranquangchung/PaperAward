import json

p = "data/papers/ml/jailbreak-adaptive-iclr2024.json"
d = json.load(open(p))
steps = d["figure_anim"]["steps"]
# step3 (idx2): extend y1 to include </rule> fully, stop before rule2 <rule> (~0.41)
steps[2]["focus"] = [[0.02, 0.10, 0.98, 0.39]]
# step5 (idx4): start above rule5 <rule> (~0.683) and its first line
steps[4]["focus"] = [[0.02, 0.675, 0.98, 0.885]]
with open(p, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("fixed step3/step5 boxes")