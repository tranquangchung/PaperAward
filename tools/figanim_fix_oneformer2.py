import json
P = "data/papers/vision/oneformer-cvpr2023.json"
with open(P) as f:
    d = json.load(f)
steps = d["figure_anim"]["steps"]
steps[6]["focus"] = [[0.46, 0.23, 0.7, 0.535]]
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("fixed2")