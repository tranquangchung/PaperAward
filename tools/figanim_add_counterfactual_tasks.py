import json

P = "data/papers/nlp/counterfactual-tasks-naacl2024.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/counterfactual-tasks-naacl2024/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "The counterfactual-task benchmark pairs ordinary tasks (blue) with counterfactual counterparts (orange) across a dozen task families, and the performance bars show how much language-model accuracy drops when the rules of the task change."
        },
        {
            "caption": "The top row covers verbal and symbolic tasks: arithmetic in a different numeral base, code execution and code generation, subject-verb parsing, and deductive logic, each shown as a bar of performance next to an example prompt.",
            "focus": [[0.13, 0.01, 0.92, 0.25]]
        },
        {
            "caption": "The Default condition follows real-world conventions (the upright Earth icon); the Counterfactual condition rotates the world (the upside-down Earth icon) and rewrites the task rules accordingly, such as counting in base nine instead of base ten.",
            "focus": [[0.01, 0.24, 0.92, 0.56]]
        },
        {
            "caption": "The bottom row extends the idea to perception-heavy tasks: spatial coordinates on a rotated compass, drawing, guitar chord fingering, note identification in a melody, chess legality, and the SET card game.",
            "focus": [[0.01, 0.50, 0.92, 0.74]]
        },
        {
            "caption": "Counterfactual variants alter the underlying world rather than the wording: a hundred-eighty-degree-rotated drawing, a guitar tuned differently, a melody in a different key, and a SET rule with an extra card-shape exception all change the correct answer.",
            "focus": [[0.01, 0.76, 0.92, 0.99]]
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")