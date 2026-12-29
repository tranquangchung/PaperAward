import json

P = "data/papers/nlp/clinical-ie-emnlp2022.json"
d = json.load(open(P))
assert "figure_anim" not in d

d["figure_anim"] = {
    "figure": "assets/figs/clinical-ie-emnlp2022/fig1_guided_prompting.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "Guided prompting in one picture: the same clinical note is given to the model as a "
         "zero-shot prompt or as a one-shot example plus guidance, and the outputs differ.",
         "focus": None},
        {"caption": "Zero-shot: the model is asked to create a list of medications and answers in free-form "
         "prose buried inside a full sentence.",
         "focus": [[0.10, 0.155, 0.945, 0.345]]},
        {"caption": "Parsing that prose takes a complex resolver of the LM output before the medication "
         "names can be extracted.",
         "focus": [[0.105, 0.36, 0.92, 0.465]]},
        {"caption": "The fix: prepend one example in the exact target format, in green, plus a short "
         "guidance instruction, in brown.",
         "focus": [[0.10, 0.505, 0.945, 0.695]]},
        {"caption": "Guided, the model replies in the demonstrated format: one dash-prefixed medication "
         "name per line, in blue.",
         "focus": [[0.10, 0.695, 0.945, 0.85]]},
        {"caption": "The payoff: a minimal resolver now maps the output to the same list, with far less "
         "post-processing code.",
         "focus": [[0.105, 0.865, 0.92, 0.97]]},
    ],
}

with open(P, "w") as f:
    json.dump(d, f, indent=1, ensure_ascii=False)
    f.write("\n")
print("added figure_anim,", len(d["figure_anim"]["steps"]), "steps")