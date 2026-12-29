import json

P = "data/papers/nlp/rlprompt-emnlp2022.json"
with open(P) as f:
    d = json.load(f)

d["figure_anim"] = {
    "figure": "assets/figs/rlprompt-emnlp2022/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "RLPROMPT trains a prompt policy with RL: the policy on the left generates discrete prompts used by two frozen language models on the right, and reward signals close the loop."},
        {"caption": "The prompt policy: a task-specific MLP inserted into a frozen pre-trained LM turns the LM state into prompt embeddings, read out as tokens like \"reviewer\" and \"information\".", "focus": [[0.165, 0.05, 0.385, 0.70]]},
        {"caption": "For classification, the prompt fills the [MASK] slot of a masked LM; the mask-infilling probabilities (here P(\"Tech\") = 0.76) give the task prediction.", "focus": [[0.48, 0.08, 0.85, 0.44]]},
        {"caption": "For generation, a left-to-right LM continues the prompt to produce tokens (\"Food is delicious\"), the output used for the task reward.", "focus": [[0.48, 0.40, 0.86, 0.71]]},
        {"caption": "Task rewards (76.0 and 86.3 here) flow back along the red arrows to update the task-specific MLP with policy gradients, while the yellow arrows carry the generated prompt to the LMs.", "focus": [[0.40, 0.22, 0.60, 0.62]]}
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")