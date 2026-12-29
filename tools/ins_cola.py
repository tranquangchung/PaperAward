import json

path = "data/papers/speech/cola-icassp2021.json"
s = open(path).read()
assert s.count('"figure_anim"') == 0

anim = {
    "figure": "assets/figs/cola-icassp2021/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "The full pipeline: contrastive pre-training on audio pairs on the left, then the learned encoder powers several downstream tasks on the right.", "focus": []},
        {"caption": "Both segments of a clip go through the same shared encoder.", "focus": [[0.0, 0.24, 0.20, 0.48], [0.0, 0.62, 0.20, 0.89]]},
        {"caption": "In the top row, the encoder's embedding passes through a projection head to give $z_x$.", "focus": [[0.035, 0.16, 0.482, 0.485]]},
        {"caption": "The bottom row follows the identical path, ending at its own projection $z_{x'}$.", "focus": [[0.035, 0.57, 0.482, 0.89]]},
        {"caption": "Because they come from the same clip, the loss maximizes agreement between the two projections.", "focus": [[0.405, 0.14, 0.585, 0.90]]},
        {"caption": "For downstream training, the pre-trained encoder is reused - fixed or fine-tuned.", "focus": [[0.585, 0.04, 0.84, 0.58]]},
        {"caption": "Separate classifier heads $C_1$ through $C_N$ handle each downstream task.", "focus": [[0.835, 0.42, 0.985, 0.53], [0.835, 0.72, 0.985, 0.83]]}
    ]
}

i = s.rstrip().rfind("}")
body = ",\n \"figure_anim\": " + json.dumps(anim, indent=1).replace("\n", "\n ") + "\n"
open(path, "w").write(s[:i] + body + s[i:])

d = json.load(open(path))
assert "figure_anim" in d
assert len(d["figure_anim"]["steps"]) == 7
print("OK inserted")