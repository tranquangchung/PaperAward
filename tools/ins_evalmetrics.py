import json
P = "data/papers/nlp/eval-metrics-tacl2024.json"
anim = {
 "figure": "assets/figs/eval-metrics-tacl2024/fig1-ranking-correlation.png",
 "source": "Figure 1 of the paper",
 "steps": [
  {"caption": "Spearman rank correlation of the 20 metrics across the 37 SemEval-2017 teams; near-white cells mean two metrics rank the systems nearly identically.",
   "focus": []},
  {"caption": "The colorbar shows the color scale: dark purple marks low correlation and near-white marks metrics ranking the teams identically.",
   "focus": [[0.15, 0.006, 0.965, 0.078]]},
  {"caption": "A tilde after a metric name means the confusion matrix was calibrated before computing that metric (Eq. 6).",
   "focus": [[0.02, 0.108, 0.142, 0.818], [0.15, 0.79, 0.942, 0.958]]},
  {"caption": "The diagonal holds each metric's correlation with itself: the brightest cells run from top left to bottom right.",
   "focus": [[0.15, 0.10, 0.945, 0.822]]},
  {"caption": "Class-2 recall r2 is the outlier: its row is nearly all dark, so its ranking of teams opposes the other metrics.",
   "focus": [[0.085, 0.674, 0.14, 0.714], [0.15, 0.672, 0.945, 0.716]]},
  {"caption": "Only four pairs of metrics reach 100; most other pairs do not rank the 37 teams identically.",
   "focus": [[0.15, 0.10, 0.945, 0.822]]}
 ]
}
s = open(P).read()
assert '"figure_anim"' not in s, "figure_anim already present"
i = s.rstrip().rfind("}")
body = ',\n "figure_anim": ' + json.dumps(anim, indent=1).replace("\n", "\n ") + "\n"
out = s[:i] + body + s[i:]
d = json.loads(out)
assert "figure_anim" in d
open(P, "w").write(out)
print("inserted, steps:", len(d["figure_anim"]["steps"]))