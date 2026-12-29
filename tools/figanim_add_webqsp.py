import json
P = "data/papers/nlp/webqsp-acl2016.json"
d = json.load(open(P))
d["figure_anim"] = {"figure": "assets/figs/webqsp-acl2016/fig1.png", "source": "Figure 1 of the paper", "steps": [
    {"caption": "Semantic parsing for question answering, top to bottom: a natural-language question, its structured meaning written as three linked components, that meaning drawn as a path through a knowledge base, and finally the executable query that retrieves the answer."},
    {"caption": "The question and its meaning. For “who voiced Meg on Family Guy?”, the parser records the topic entity (the character Meg Griffin), the inference chain to follow (from the character into the program, then to its actors), and two constraints: the program must be Family Guy, and the performance type must be voice.", "focus": [[0.03, 0.03, 0.97, 0.11], [0.05, 0.14, 0.95, 0.36]]},
    {"caption": "The meaning as a graph. The topic entity connects through the in-tv-program relation to an intermediate blank node; that node is pinned by the two constraints — its series is Family Guy and its special performance type is voice — and the actor relation out of the blank node leads to the unknown answer, drawn as the shaded node.", "focus": [[0.05, 0.38, 0.95, 0.62]]},
    {"caption": "The query. The graph is compiled into a query against the knowledge base: one pattern chain ties the character to the answer variable while the series and performance-type patterns enforce the constraints, and running it returns the voiced actor.", "focus": [[0.05, 0.63, 0.95, 0.99]]},
    {"caption": "This question-plus-meaning-plus-query triple is the training signal for the semantic parser — the largest dataset of its kind at the time — and the reason freebase questions can be answered end to end."}
]}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")