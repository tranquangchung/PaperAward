import json

P = "data/papers/nlp/pan-acl2017.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/pan-acl2017/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {"caption": "The full pipeline for building a name tagger without any hand-labeled training data: automatic annotation generation on top, then two bootstrapping stages that expand coverage on unlabeled Wikipedia articles."},
        {"caption": "Top block — annotation generation. Each English knowledge-base page is classified into an entity type (person, city, state, university) using its knowledge-base properties as features, trained from abstract meaning representation annotations. Examples like en/Michigan with demonym and largestCity properties get the label State|GPE.", "focus": [[0.0, 0.0, 1.0, 0.31]]},
        {"caption": "The generated labels are propagated to other-language pages through cross-lingual links, then projected onto anchor links in raw text, so articles in Ukrainian, Tamil, Thai and more inherit the same entity-type tags — bootstrapping tagged data far beyond English.", "focus": [[0.03, 0.31, 0.97, 0.55]]},
        {"caption": "Self-training stage. A small set of seeds is selected from the generated data to train an initial name tagger, which then tags unlabeled articles; the high-confidence predictions are added back to the training data and the cycle repeats.", "focus": [[0.0, 0.57, 1.0, 0.87]]},
        {"caption": "Finally, training data selection: because machine-generated tags are noisy, candidates are ranked by entity commonness and topic relatedness, and only the most reliable instances are kept for training.", "focus": [[0.0, 0.88, 1.0, 1.0]]},
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")