import json

P = "data/papers/nlp/freebase-qa-emnlp2013.json"
with open(P) as f:
    d = json.load(f)
assert d.get("figure_anim") is None

fig = d["paper_figures"][0]
source = fig["caption"]

fa = {
    "figure": fig["file"],
    "source": source,
    "steps": [
        {
            "caption": "Semantic parsing by bridging and alignment, in one picture. The question at the bottom is mapped upward to a logical form - 'Type.University intersect Education.BarackObama' - which is then executed against the database to produce the answer. Two kinds of links do the mapping: red dashed alignment links between question words and Freebase predicates or entities, and a purple dotted bridging link between two predicates.",
            "focus": None,
        },
        {
            "caption": "The input is the utterance itself: 'Which college did Obama go to ?' Every element of the question is italicized in green, and the two content words the parser will latch onto - 'college' and 'Obama' - sit directly above the links that connect them to the knowledge base.",
            "focus": [[0.0, 0.80, 1.0, 1.0]],
        },
        {
            "caption": "On the left, an alignment link - the red dashed line labeled 'alignment' - connects the word 'college' to the predicate Type.University. This is how the question vocabulary is grounded: a common noun in the question is aligned to the type name it denotes in Freebase.",
            "focus": [[0.05, 0.33, 0.55, 0.92]],
        },
        {
            "caption": "On the right, 'Obama' aligns to the entity BarackObama. From there, a purple dotted 'bridging' link runs upward: BarackObama is connected through the inverse of the Education relation to the predicate Education, which in turn points at Type.University. Bridging chains predicates together when a single alignment would not reach the target.",
            "focus": [[0.50, 0.38, 0.95, 0.92]],
        },
        {
            "caption": "The links combine into the logical form at the top: 'Type.University intersect Education.BarackObama' - the set of universities that are education-institutions of Barack Obama. The dark red arrow hands this expression to the database for execution, which returns the answer.",
            "focus": [[0.15, 0.05, 0.85, 0.45]],
        },
    ],
}

d["figure_anim"] = fa
with open(P, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")