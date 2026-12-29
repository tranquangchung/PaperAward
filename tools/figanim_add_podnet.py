import json
P = "data/papers/vision/podnet-eccv2020.json"
d = json.load(open(P))
d["figure_anim"] = {
 "figure": "assets/figs/podnet-eccv2020/fig3.png",
 "source": "Figure 3 of the paper",
 "steps": [
  {"caption": "PODNet runs an input image through the current and a frozen copy of a convolutional layer, then feeds the two feature maps both to a multi-mode classification loss and to a new pooling-based distillation loss that keeps the model from drifting too far."},
  {"caption": "On the left, the input image is processed by the current layer (in blue) and by the same layer frozen from the previous task (in gray), producing a new feature map and an older one that later steps compare.",
   "focus": [[0.05, 0.05, 0.35, 1.0]]},
  {"caption": "Along the top, the new features go through a classification module with several sets of parameters to produce predictions, which are scored by the multi-mode classification loss.",
   "focus": [[0.3, 0.0, 1.0, 0.45]]},
  {"caption": "Along the bottom, the POD distillation loss has two parts: one compares the new and old feature maps directly, and the other uses attention maps so that pooling respects where each spatial region was before.",
   "focus": [[0.3, 0.45, 1.0, 1.0]]}
 ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")