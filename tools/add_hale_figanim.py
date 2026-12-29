import json
P = "data/papers/nlp/hale-naacl2001.json"
d = json.load(open(P))
assert d.get("figure_anim") is None, "figure_anim already set"
fa = {
    "figure": "assets/figs/hale-naacl2001/fig1.png",
    "source": "Main verb reading",
    "steps": [
        {"caption": "'The horse raced past the barn' read with 'raced' as the main verb: one parse tree over the same six words. Hale's probabilistic parser assigns and scores this structure, then weighs it against the alternative reduced-relative reading of the sentence.", "focus": None},
        {"caption": "Top of the tree: S (sentence) splits into a subject NP - 'the horse' - and a VP. Under the main-verb reading, the subject NP is the phrase that performs the action, so 'raced' must attach as the VP's head.", "focus": [0.0, 0.0, 0.50, 0.44]},
        {"caption": "Inside the VP: the verb VBD 'raced' combines with a prepositional phrase PP. Here 'raced' plays the main-verb role - it heads the sentence and takes 'past the barn' as part of its own phrase structure.", "focus": [0.22, 0.18, 0.72, 0.62]},
        {"caption": "Inside the PP: IN 'past' combines with an NP built from DT 'the' and NN 'barn'. Hale's model assigns each of these attachments a probability conditioned on the words seen so far, and the main-verb tree wins when its total probability beats the reduced-relative alternative.", "focus": [0.36, 0.32, 0.72, 0.95]},
    ],
}
d["figure_anim"] = fa
with open(P, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")