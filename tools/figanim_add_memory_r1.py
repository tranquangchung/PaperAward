import json

P = "data/papers/nlp/memory-r1-arxiv2025.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/memory-r1-arxiv2025/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {"caption": "The Memory-R1 framework in two stages: a reinforcement-learning-trained Memory Manager builds a memory bank from past dialogues, and a second agent answers new questions using that bank."},
        {"caption": "Stage 1 begins with the multi-session dialogues: an information extraction step pulls out the salient facts, then a search over the memory bank finds whether related memories already exist.", "focus": [[0.02, 0.15, 0.53, 0.55]]},
        {"caption": "The Memory Manager, fine-tuned with reinforcement learning, decides what to do for each extracted fact by choosing among four operations: add the fact, update an existing memory, delete an obsolete one, or do nothing.", "focus": [[0.53, 0.05, 0.76, 0.60]]},
        {"caption": "The result is a constructed memory bank, refreshed as new dialogues arrive; the dashed arrows show the same bank being consulted later at answer time.", "focus": [[0.76, 0.18, 0.99, 0.55]]},
        {"caption": "Stage 2 starts when a new question arrives: relevant memories are retrieved from the bank and assembled into a memory-augmented prompt.", "focus": [[0.02, 0.58, 0.53, 0.93]]},
        {"caption": "The Answer Agent then generates the final response over that prompt, with memory distillation separating the retrieved memories from the reasoning, producing the answer box on the right.", "focus": [[0.53, 0.58, 0.99, 0.93]]},
    ],
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")