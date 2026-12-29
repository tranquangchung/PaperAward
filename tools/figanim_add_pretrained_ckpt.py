import json

P = "data/papers/nlp/pretrained-ckpt-tacl2020.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/pretrained-ckpt-tacl2020/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "Model-generated versus reference summaries used for human evaluation of task-oriented dialogue. Each block lists five systems for the same dialogue, with the gold reference at the bottom; words in orange are incorrect or repeated information."
        },
        {
            "caption": "First example (the Queen's 90th birthday): the randomly initialized model merely echoes the input phrase, and the shared-BERT variant both mis-attributes the tribute and repeats the word 'unwittingly' — both errors are flagged in orange, while the gold summary states what actually happened.",
            "focus": [[0.0, 0.015, 1.0, 0.185]]
        },
        {
            "caption": "Second example (Team Sky doping allegations): the random-to-random model flips the meaning by claiming the steroid was used against Sir Bradley Wiggins, and the random-to-GPT variant hallucinates a nonexistent 'team Sky' — neither error appears in the gold reference.",
            "focus": [[0.0, 0.185, 1.0, 0.36]]
        },
        {
            "caption": "Third example (concert shooting): pretrained encoders help, but models still invent details — 'a 19-year-old American singer', the victim's identity, and 'shot and wounded' are all orange-flagged fabrications, whereas the gold summary sticks to the five people shot at the California nightclub.",
            "focus": [[0.0, 0.36, 1.0, 0.55]]
        },
        {
            "caption": "Fourth example (public toilets on Skye): the random-to-GPT summary repeats the island's name three times and invents a 'ladies' toilet', showing that repetition errors persist even with a strong pretrained language-model decoder.",
            "focus": [[0.0, 0.55, 1.0, 0.745]]
        },
        {
            "caption": "Fifth example (jailed for online abuse): every system gets the sentence skeleton roughly right, but the orange spans reveal wrong sentence lengths, wrong locations, and invented guilt — precisely the kind of factual slip that human evaluation, not automatic scores, is used to catch.",
            "focus": [[0.0, 0.745, 1.0, 0.99]]
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")