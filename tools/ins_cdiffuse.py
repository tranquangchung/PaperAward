import json

p = "data/papers/speech/cdiffuse-icassp2022.json"
s = open(p).read()
assert '"figure_anim"' not in s, "already inserted"
i = s.rstrip().rfind("}")

anim = {
    "figure": "assets/figs/cdiffuse-icassp2022/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "One chain, two directions: solid arrows push clean speech toward the noisy recording, dashed arrows reverse that path to generate clean speech.",
            "focus": [],
        },
        {
            "caption": "The chain starts at clean speech $x_0$, the waveform the method must recover from the degraded input.",
            "focus": [[0.01, 0.27, 0.23, 0.64]],
        },
        {
            "caption": "At step $t$ the state is a weighted mix $(1 - m_t) x_0 + m_t y$ of clean and noisy speech, still wrapped in Gaussian noise $\\varepsilon$.",
            "focus": [[0.285, 0.13, 0.485, 0.755]],
        },
        {
            "caption": "At the end of the forward chain the state is the noisy recording $y$ itself, still accompanied by Gaussian noise.",
            "focus": [[0.59, 0.13, 0.79, 0.755]],
        },
        {
            "caption": "Training targets combined noise $(y - x_0) + \\varepsilon$: the loss at the right pulls the network's prediction toward this known mixture.",
            "focus": [[0.755, 0.33, 1.0, 0.645]],
        },
        {
            "caption": "Sampling reverses the process: dashed arrows walk the state back one noisy step at a time, ending at the model's clean estimate.",
            "focus": [[0.175, 0.44, 0.305, 0.56], [0.47, 0.435, 0.61, 0.56], [0.24, 0.865, 0.79, 0.94]],
        },
    ],
}

body = ",\n \"figure_anim\": " + json.dumps(anim, indent=1).replace("\n", "\n ") + "\n"
open(p, "w").write(s[:i] + body + s[i:])

d = json.load(open(p))
assert "figure_anim" in d and len(d["figure_anim"]["steps"]) == 6
print("OK inserted")