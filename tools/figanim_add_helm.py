import json
P = "data/papers/nlp/helm-tmlr2023.json"
d = json.load(open(P))
d["figure_anim"] = {
 "figure": "assets/figs/helm-tmlr2023/fig5.png",
 "source": "Figure 5 of the paper",
 "steps": [
  {"caption": "HELM standardizes language model evaluation as a pipeline of three components: a scenario defines the task, an adaptation wraps the model for that task, and metrics score the outputs along several dimensions."},
  {"caption": "The scenario on the left comes from an existing dataset, here the IMDB sentiment dataset, and it fixes what the evaluation wants to measure before any model is run.",
   "focus": [[0.0, 0.0, 0.22, 1.0]]},
  {"caption": "In the middle, the model is plugged into an adaptation, here a prompting adapter, so the same underlying model such as GPT-3 can be evaluated under different input formats without changing the scenario.",
   "focus": [[0.28, 0.0, 0.62, 1.0]]},
  {"caption": "On the right, metrics rate the model's outputs, and HELM goes beyond a single accuracy number by scoring multiple dimensions such as robustness alongside accuracy.",
   "focus": [[0.75, 0.0, 1.0, 1.0]]}
 ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")