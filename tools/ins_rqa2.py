import json

P = "data/papers/nlp/rocketqav2-emnlp2021.json"
anim = {
 "figure": "assets/figs/rocketqav2-emnlp2021/fig3.png",
 "source": "Figure 3 of the paper",
 "steps": [
  {"caption": "RocketQAv2's training architecture: pre-trained RocketQA encoders at the bottom initialize the two boxes at the top, augmented training data flows through the middle, and dynamic distillation couples retriever and re-ranker.", "focus": []},
  {"caption": "Training starts from pre-trained RocketQA encoders, whose weights initialize both components of the joint model.",
   "focus": [[0.05, 0.57, 0.30, 0.99], [0.70, 0.57, 0.97, 0.99]]},
  {"caption": "Training instances are augmented two ways: hard negatives sampled from the retriever, plus confident re-ranker disagreements that denoise the list.",
   "focus": [[0.30, 0.44, 0.64, 0.97]]},
  {"caption": "Augmented instances flow into the re-ranker, while both encoders score every candidate in the same list.",
   "focus": [[0.391, 0.306, 0.992, 0.737]]},
  {"caption": "Dynamic listwise distillation aligns the two score vectors: each is softmaxed over the candidate list and the divergence between them is minimized.",
   "focus": [[0.15, 0.0, 0.87, 0.21]]},
  {"caption": "Both encoders are updated in one joint training run; at deployment the standard two-stage pipeline is used unchanged, reaching 41.9 MRR@10 on MSMARCO dev.",
   "focus": [[0.0, 0.16, 0.34, 0.49], [0.66, 0.16, 1.0, 0.49], [0.04, 0.73, 0.30, 0.99], [0.70, 0.73, 0.97, 0.99]]}
 ]
}

s = open(P).read()
assert s.count('"figure_anim"') == 0, "already inserted"
i = s.rstrip().rfind("}")
body = ',\n "figure_anim": ' + json.dumps(anim, indent=1).replace("\n", "\n ") + "\n"
open(P, "w").write(s[:i] + body + s[i:])
d = json.load(open(P))
assert "figure_anim" in d and len(d["figure_anim"]["steps"]) == 6
print("inserted OK, steps =", len(d["figure_anim"]["steps"]))