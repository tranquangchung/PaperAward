import json
P = "data/papers/vision/semantickitti-iccv2019.json"
d = json.load(open(P))
d["figure_anim"] = {
 "figure": "assets/figs/semantickitti-iccv2019/fig2.png",
 "source": "Figure 2 of the paper",
 "steps": [
  {"caption": "SemanticKITTI shows raw LiDAR data and its dense per-point semantic labels side by side: a single sparse scan on top, many scans superimposed below, and the full label palette at the bottom."},
  {"caption": "The top view is one single LiDAR sweep: points trace out thin concentric rings from the sensor, mostly bare road surface, with only a handful of labeled objects such as cars, poles, and vegetation visible near the center.",
   "focus": [[0.05, 0.0, 1.0, 0.48]]},
  {"caption": "The middle view superimposes many consecutive scans of the same street, so the point cloud becomes dense; large surfaces like the road, sidewalk, and parking areas turn into solid colored regions, and moving objects appear as colored streaks.",
   "focus": [[0.05, 0.5, 1.0, 0.82]]},
  {"caption": "The legend at the bottom lists every semantic class in the dataset, from road, sidewalk, and parking to car, pole, vegetation, terrain, trunk, building, and two catch-all categories, each with the exact color used in the scans.",
   "focus": [[0.1, 0.82, 1.0, 1.0]]}
 ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")