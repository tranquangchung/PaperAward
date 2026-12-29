import json

P = "data/papers/nlp/gptscore-naacl2023.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/gptscore-naacl2023/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {
            "caption": "GPTScore turns any evaluation criterion into a prompt: the left half assembles an evaluation protocol, the middle is the resulting text input to the model, the right is the score it produces."
        },
        {
            "caption": "An evaluation protocol has two parts: a task specification (what to generate, e.g. \"Generate a summary for the following text.\") and aspect definitions (what counts as good along each dimension, e.g. REL: the details in the summary are consistent with the source text; plus INF and more).",
            "focus": [[0.0, 0.0, 0.19, 0.90]]
        },
        {
            "caption": "A template interleaves these pieces with the data slots: task specification and aspect definition on top, then the candidate text and the reference for demonstration — all marked with {braces}.",
            "focus": [[0.14, 0.05, 0.34, 0.60]]
        },
        {
            "caption": "The evaluation sample (the candidate to score) and demonstrated samples (in-context examples of good and bad outputs) fill the slots, giving GPT-3 a few-shot sense of the criterion.",
            "focus": [[0.28, 0.0, 0.48, 0.90]]
        },
        {
            "caption": "Everything is glued into one prompt: the aspect (here REL) defines the instruction, demonstrations sit above the candidate — so the model reads evaluation as a generation task, not a fixed metric.",
            "focus": [[0.48, 0.0, 0.80, 1.0]]
        },
        {
            "caption": "GPTScore then scores the candidate under that aspect — the conditional probability the model assigns — here INF gets 0.8 and REL gets 0.9, each a flexible score for any criterion.",
            "focus": [[0.80, 0.0, 1.0, 1.0]]
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")