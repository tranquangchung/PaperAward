import json

P = "data/papers/ml/rubrics-as-rewards-iclr2026.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/rubrics-as-rewards-iclr2026/fig1-overview.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "Rubrics as Rewards (RaR) has two panels: rubric generation on the left, and GRPO training where an LLM judge turns rubrics into the reward signal on the right."},
        {"caption": "Rubric Generation: an LLM plus human experts, guided by reference answers, synthesize prompt-specific rubrics that are self-contained, cover the answer, ground in expert content, and weight each criterion.",
         "focus": [[0.03, 0.08, 0.34, 0.97]]},
        {"caption": "At training time each prompt is paired with a rubric of weighted criteria: Essential, Important, Optional and Pitfall items, each stating what the answer must identify, link, mention or avoid.",
         "focus": [[0.36, 0.15, 0.64, 0.95]]},
        {"caption": "The policy model generates a group of rollouts for the prompt, exactly as in standard GRPO.",
         "focus": [[0.64, 0.15, 1.0, 0.42]]},
        {"caption": "An LLM judge scores each rollout against the rubric criteria, checking which essential and important items the answer hits and which pitfalls it falls into.",
         "focus": [[0.55, 0.68, 0.90, 0.92]]},
        {"caption": "The judge's score becomes the rubric reward; group advantage computation normalizes rewards within the group and updates the policy, replacing ungrounded reward models with explicit checklists.",
         "focus": [[0.62, 0.38, 0.92, 0.65]]},
    ],
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")