import json

P = "data/papers/nlp/roleplay-naacl2024.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/roleplay-naacl2024/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {"caption": "Role-play prompting asks the LLM to answer as a character, in two stages: first construct a role prompt, then use it to answer the question."},
        {"caption": "Stage 1 (prompt construction) starts from a single input: a role-setting prompt that describes the character the model should adopt.",
         "focus": [[0.1, 0.09, 0.88, 0.22]]},
        {"caption": "The LLM replies with a role-feedback prompt: a text describing how that character would behave, which becomes the role definition.",
         "focus": [[0.1, 0.23, 0.88, 0.40]]},
        {"caption": "Stage 2 (question answering) assembles the full chat prompt: the role-setting and role-feedback from Stage 1, followed by the actual question.",
         "focus": [[0.1, 0.54, 0.88, 0.79]]},
        {"caption": "The highlighted lines are the role-play part of the prompt: by having the model first generate its own role description, the character is grounded before it sees the question.",
         "focus": [[0.11, 0.56, 0.65, 0.72]]},
        {"caption": "The assistant's output is the in-character answer to the question; no fine-tuning is needed, only the two prompt stages.",
         "focus": [[0.1, 0.81, 0.88, 0.98]]},
    ],
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")