import json

P = "data/papers/nlp/reft-acl2024.json"
s = open(P).read()
assert s.count('"figure_anim"') == 0, "already inserted"

anim = {
    "figure": "assets/figs/reft-acl2024/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "This figure contrasts the two training recipes on one math example: the middle band is standard supervised fine-tuning, and the bottom band is ReFT, which warms up first and then reinforces on verifiable answers.", "focus": []},
        {"caption": "Every training example is a question, a step-by-step chain-of-thought solution, and a single final answer that a verifier can check.",
         "focus": [[0.015, 0.045, 0.985, 0.39]]},
        {"caption": "Supervised fine-tuning copies the golden solution: the model is trained on every example's chain-of-thought for several SFT epochs over the same fixed data.",
         "focus": [[0.01, 0.375, 0.965, 0.635]]},
        {"caption": "ReFT keeps the supervised start: a short warm-up fine-tunes the SFT model before reinforcement begins.",
         "focus": [[0.08, 0.615, 0.38, 0.79]]},
        {"caption": "During reinforcement, the model answers the question itself. On-policy sampling produces a fresh chain-of-thought and answer, $(x, e', y')$.",
         "focus": [[0.05, 0.72, 0.68, 0.88]]},
        {"caption": "A verifier compares the sampled answer with the golden one. A matching answer passes the check and earns the golden reward that drives learning.",
         "focus": [[0.60, 0.715, 0.80, 0.915]]},
        {"caption": "The result is a final policy trained from many verifiable samples rather than memorized golden solutions - ReFT's key idea.",
         "focus": [[0.815, 0.65, 0.99, 0.90]]},
    ],
}

i = s.rstrip().rfind("}")
body = ',\n "figure_anim": ' + json.dumps(anim, indent=1).replace("\n", "\n ") + "\n"
open(P, "w").write(s[:i] + body + s[i:])

d = json.load(open(P))
assert "figure_anim" in d and len(d["figure_anim"]["steps"]) == 7
print("inserted OK")