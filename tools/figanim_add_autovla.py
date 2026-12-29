import json
P = "data/papers/ml/autovla-neurips2025.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/autovla-neurips2025/fig3-training-pipeline.png",
    "source": "Figure 3 of the paper",
    "steps": [
        {"caption": "AutoVLA training pipeline: a large vision-language teacher distills world knowledge into a small driving policy, supervised fine-tuning teaches it reasoning and actions, and reinforcement fine-tuning with a reward model polishes the driving decisions."},
        {"caption": "Stage 1 - knowledge distillation: the large teacher vision-language model sees the same camera inputs as the student and provides ground-truth driving decisions.", "focus": [[0.02, 0.01, 0.60, 0.15]]},
        {"caption": "Stage 2 - supervised fine-tuning: reasoning data pairs ground-truth trajectories with action and chain-of-thought reasoning targets that the student imitates.", "focus": [[0.02, 0.15, 0.60, 0.27]]},
        {"caption": "The student policy: a small vision-language model first emits reasoning tokens (scene analysis, critical object identification, intention reasoning, final action decision) and then action tokens.", "focus": [[0.02, 0.27, 0.60, 0.55]]},
        {"caption": "Policy inputs: a system prompt assigning the self-driving role, high-level instructions, ego states such as velocity and acceleration, and multi-view camera streams.", "focus": [[0.02, 0.55, 0.60, 1.0]]},
        {"caption": "Stage 3 - reinforcement fine-tuning: for each scene the policy samples multiple reasoning trajectories, thinking slowly for complex scenarios and fast for straightforward ones.", "focus": [[0.58, 0.10, 1.0, 0.82]]},
        {"caption": "A reward model scores every sample on safety and comfort versus travel progress, with a penalty for slow thinking; group relative policy optimization turns these rewards into policy updates.", "focus": [[0.58, 0.82, 1.0, 1.0]]},
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")