import json

P = "data/papers/vision/lvbench-iccv2025.json"
d = json.load(open(P))
fa = d["figure_anim"]

fa["steps"][2]["caption"] = (
    "With 0 or 1 frames all three sit below 34 percent — almost nothing "
    "survives such sparse sampling of an hour-long video."
)
fa["steps"][3]["caption"] = (
    "Climbing to 4 or 8 frames keeps every model rising — the strongest "
    "pulls clearly ahead of the pack."
)
fa["steps"][4]["caption"] = (
    "Even 50 fixed frames leave the strongest model at only about 50 "
    "percent — far short of what denser sampling will reach."
)

with open(P, "w") as f:
    json.dump(d, f, indent=1, ensure_ascii=False)
    f.write("\n")
print("fixed captions for steps 3-5")