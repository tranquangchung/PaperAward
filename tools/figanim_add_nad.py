import json

P = 'data/papers/ml/neural-attention-distillation-iclr2021.json'
with open(P) as f:
    d = json.load(f)

d['figure_anim'] = {
    "figure": "assets/figs/neural-attention-distillation-iclr2021/fig1-pipeline.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "The NAD framework at a glance: (a) standard finetuning, (b) our pipeline - finetune a teacher, then distill attention into the student - and (c) the per-group attention matching inside NAD."
        },
        {
            "caption": "Baseline (a): the backdoored CNN (red dot) is directly finetuned on clean data. Finetuning alone erases the backdoor only slowly and imperfectly.",
            "focus": [[0.10, 0.18, 0.23, 0.81]]
        },
        {
            "caption": "Step 1, panel (b): finetune the backdoored model on a tiny clean subset. Its attention maps now ignore the trigger, so this model becomes the teacher.",
            "focus": [[0.29, 0.18, 0.62, 0.46]]
        },
        {
            "caption": "Step 2: the student is finetuned on clean data while an NAD loss pulls its attention toward the teacher's, so the trigger dies but accuracy survives.",
            "focus": [[0.33, 0.45, 0.62, 0.81]]
        },
        {
            "caption": "Inside NAD (c): the student's feature maps (right) are matched to the teacher's (left) with a distillation loss.",
            "focus": [[0.65, 0.26, 0.92, 0.49]]
        },
        {
            "caption": "This matching repeats after every residual group; the result is a clean CNN - the backdoor is gone and clean accuracy barely moves.",
            "focus": [[0.69, 0.42, 0.84, 0.81]]
        }
    ]
}

with open(P, 'w') as f:
    json.dump(d, f, indent=1, ensure_ascii=False)
    f.write('\n')
print('written', len(d['figure_anim']['steps']), 'steps')