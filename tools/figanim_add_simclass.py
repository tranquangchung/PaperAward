import json

P = "data/papers/nlp/simclass-naacl2025.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/simclass-naacl2025/framework.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "SimClass simulates a virtual classroom where LLM agents play a teacher, an assistant, and classmates, all grounded in the real state of the class session."},
        {"caption": "Four class roles: the Teacher explains, Assistants help, Classmates ask questions, and the real User joins and observes the class.",
         "focus": [[0.03, 0.42, 0.33, 0.68]]},
        {"caption": "The dialogue is grounded in the class materials, such as the current slide, so the simulated conversation follows the actual lesson.",
         "focus": [[0.02, 0.02, 0.33, 0.38]]},
        {"caption": "The Class State Receptor gathers role descriptions, learning materials, and dialogue history into a structured class state.",
         "focus": [[0.02, 0.68, 0.37, 0.93]]},
        {"caption": "The Class Session Controller first uses a Manager to select a function, then selects a speaker to continue the class.",
         "focus": [[0.40, 0.70, 0.97, 0.97]]},
        {"caption": "In the dialogue history, teacher and classmate messages unfold the topic of the current slide.",
         "focus": [[0.37, 0.03, 0.98, 0.35]]},
        {"caption": "The student can ask questions at any time and get answers from the simulated class, while the lower controller machinery stays hidden from them.",
         "focus": [[0.40, 0.33, 0.99, 0.63]]},
    ],
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")