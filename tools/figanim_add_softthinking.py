#!/usr/bin/env python3
"""Add figure_anim to soft-thinking-neurips2025.json (idempotent)."""
import glob
import json

p = glob.glob("data/papers/*/soft-thinking-neurips2025.json")[0]
with open(p) as f:
    d = json.load(f)

d["figure_anim"] = {
    "figure": "assets/figs/soft-thinking-neurips2025/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {
            "caption": "The full architecture: a prelude reads the prompt, a stack of green recurrent blocks iterates on the hidden state a sampled number of times, and a coda reads the result out to predict the next token.",
        },
        {
            "caption": "The input token enters the blue prelude box. Unusually, the recurrent stream does not start from a learned token embedding: it is initialized from random noise, which is what makes the number of thinking steps decouple from the input.",
            "focus": [[0.0, 0.0, 0.34, 0.85]],
        },
        {
            "caption": "The green recurrent block is applied repeatedly, passing its state along the residual stream. Because the same weights are reused, the model can run more or fewer iterations at test time to spend more or less computation on a problem.",
            "focus": [[0.28, 0.2, 0.84, 0.9]],
        },
        {
            "caption": "The dashed arrows are input injection: the prompt embedding is re-injected into the recurrent stream at every iteration, so the blocks always know what question they are thinking about.",
            "focus": [[0.15, 0.0, 0.85, 0.5]],
        },
        {
            "caption": "Finally the pink coda reads the settled state and produces the probability distribution over the next token.",
            "focus": [[0.78, 0.0, 1.0, 0.5]],
        },
        {
            "caption": "This depth-recurrence design lets a 3.5 billion parameter model trade test-time iterations for quality: iterate longer on hard prompts without any extra parameters.",
        },
    ],
}

with open(p, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written", p)