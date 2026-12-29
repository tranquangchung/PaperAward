import json

P = "data/papers/vision/maskclip-eccv2022.json"
d = json.load(open(P))

def rep(obj, old, new):
    assert old in obj, old[:60]
    return obj.replace(old, new)

# (a) tldr: pseudo-label supervision, not distillation
d["tldr"] = rep(d["tldr"],
    "distilling those masks into DeepLab lifts zero-shot segmentation mIoU by ~50 points.",
    "supervising DeepLab with those masks as pseudo labels lifts zero-shot segmentation mIoU by up to 50 points.")

# (b) takeaway[2] evidence: same-metric comparison
ev = d["results_takeaways"][2]["evidence"]
d["results_takeaways"][2]["evidence"] = rep(ev,
    "above fully supervised DeepLabv2 numbers on some datasets (Context 66.7 vs 48.2).",
    "on par with fully supervised DeepLabv2 (e.g. VOC hIoU 87.4 vs 88.2).")

# (c) Table 1a column header
t1 = d["results_tables"][1]
assert t1["columns"][3] == "PASCAL Stuff", t1["columns"]
t1["columns"][3] = "COCO Stuff"

# (d) Table 2 fully-supervised row: 88.2 is hIoU, not mIoU
t0 = d["results_tables"][0]
assert t0["rows"][-1] == ["Fully supervised", "88.2", "39.9", "48.2", "-"], t0["rows"][-1]
t0["rows"][-1] = ["Fully supervised (hIoU)", "-", "39.9", "48.2", "88.2"]
t0["caption"] = rep(t0["caption"],
    "MaskCLIP+ vs prior zero-shot methods and fully supervised bounds.",
    "MaskCLIP+ vs prior zero-shot methods; fully supervised baseline reports hIoU only.")

# (e) method tail: 88.2 is hIoU
d["method"] = rep(d["method"], "(VOC mIoU 88.2).", "(VOC hIoU 88.2).")

json.dump(d, open(P, "w"), indent=2, ensure_ascii=False)
open(P, "a").write("\n")
print("OK: 5 fixes applied")