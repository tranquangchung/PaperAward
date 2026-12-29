import json
P = "data/papers/vision/oneformer-cvpr2023.json"
with open(P) as f:
    d = json.load(f)
steps = d["figure_anim"]["steps"]
steps[1]["focus"] = [[0.055, 0.17, 0.44, 0.545]]
steps[2]["focus"] = [[0.05, 0.52, 0.30, 0.60], [0.27, 0.62, 0.305, 0.72]]
steps[3]["focus"] = [[0.025, 0.62, 0.245, 0.89]]
steps[4]["focus"] = [[0.27, 0.62, 0.305, 0.72], [0.33, 0.51, 0.46, 0.89]]
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("fixed")