import json
P = "data/papers/nlp/visual-denotations-tacl2014.json"
d = json.load(open(P))
d["figure_anim"] = {"figure": "assets/figs/visual-denotations-tacl2014/fig2.png", "source": "Figure 2 of the paper", "steps": [
    {"caption": "Algorithm for generating the entailment graph: every image captioned in the corpus becomes a branch point, and the queue of branch-and-merge decisions grows until the whole graph is built."},
    {"caption": "Initialization. The queue of pending branch points, the set of captions assigned to each node and the entailment rules are all empty at the start.", "focus": [[0.05, 0.08, 0.30, 0.14]]},
    {"caption": "For each image in the corpus, the rules that describe when one caption entails another are generated, and the root node pairing the image with its rule-derived caption set is pushed onto the queue.", "focus": [[0.05, 0.15, 0.95, 0.30]]},
    {"caption": "The main loop pops a branch point and adds one more caption to it. If the node now has exactly two captions, both of them become children that are pushed for further branching, so the tree keeps splitting; if it already has more than two captions, only a single child branch is pushed.", "focus": [[0.05, 0.32, 0.55, 0.62], [0.12, 0.63, 0.95, 0.78], [0.12, 0.79, 0.80, 0.90]]},
    {"caption": "When the queue empties, every image has been expanded into a hierarchy of overlapping caption groups, and the approximate entailment decisions recorded along the branches form the supervision signal for the model.", "focus": [[0.05, 0.47, 0.28, 0.53]]}
]}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")