import json

path = "data/papers/ml/hml3197.json"
s = open(path).read()

anim = {
    "figure": "assets/figs/hml3197/fig-bit-level-scaling.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {"caption": "Overview: bit-level scaling laws for OPT, BLOOM, Pythia, and GPT-2, plotting mean zero-shot accuracy against total model bits at 3, 4, 8, and 16-bit precision.", "focus": []},
        {"caption": "The legend maps each color to a precision: blue 3-bit, yellow 4-bit, teal 8-bit, red 16-bit.", "focus": [[0.395, 0.27, 0.478, 0.42]]},
        {"caption": "In OPT, 4-bit matches the 8-bit and 16-bit curves while using fewer total bits, and the 3-bit curve dips erratically.", "focus": [[0.03, 0.01, 0.50, 0.50]]},
        {"caption": "BLOOM curves rise in near-parallel fashion, with 4-bit again reaching high accuracy at fewer total bits than 8-bit or 16-bit.", "focus": [[0.495, 0.01, 1.0, 0.50]]},
        {"caption": "Pythia breaks at 3-bit: the blue curve collapses as the model grows, while 4-bit stays stable near the top.", "focus": [[0.03, 0.50, 0.50, 1.0]]},
        {"caption": "GPT-2 is the smoother case: the 3-bit curve rises without big dips, yet 4-bit still ends higher.", "focus": [[0.495, 0.50, 1.0, 1.0]]},
        {"caption": "Takeaway: in every panel the 4-bit curve sits at or near the top - 4-bit is the sweet spot between accuracy and total bits.", "focus": [[0.03, 0.01, 0.50, 0.50], [0.495, 0.01, 1.0, 0.50], [0.03, 0.50, 0.50, 1.0], [0.495, 0.50, 1.0, 1.0]]},
    ],
}

body = ",\n \"figure_anim\": " + json.dumps(anim, indent=1).replace("\n", "\n ") + "\n"
# insert before the final closing brace
i = s.rstrip().rfind("}")
assert i > 0
new = s.rstrip()[:i].rstrip() + body + "}\n"
open(path, "w").write(new)
json.load(open(path))
print("inserted, json valid")