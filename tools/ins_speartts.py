import json

path = "data/papers/speech/speartts-tacl2023.json"
s = open(path).read()
assert '"figure_anim"' not in s, "already inserted - do not rerun"

anim = {
    "figure": "assets/figs/speartts-tacl2023/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "SPEAR-TTS splits text-to-speech into two stages: S1 reads text into semantic tokens, and S2 speaks them into acoustic tokens.",
            "focus": []
        },
        {
            "caption": "Input: a short stream of text tokens fed into the first stage.",
            "focus": [[0.125, 0.61, 0.20, 0.90]]
        },
        {
            "caption": "Reading (S1) needs parallel data, but benefits from audio-only pretraining and backtranslation.",
            "focus": [[0.14, 0.07, 0.485, 0.23], [0.233, 0.493, 0.394, 0.822]]
        },
        {
            "caption": "The stages connect through semantic tokens, a compact symbolic summary of the speech content.",
            "focus": [[0.39, 0.60, 0.513, 0.90]]
        },
        {
            "caption": "Speaking (S2) needs no parallel text data: it is trained purely on audio-only data.",
            "focus": [[0.542, 0.124, 0.818, 0.196], [0.517, 0.493, 0.697, 0.822]]
        },
        {
            "caption": "Finally the acoustic tokens drive a fixed audio codec that reconstructs the speech waveform.",
            "focus": [[0.703, 0.50, 0.912, 0.92]]
        }
    ]
}

i = s.rstrip().rfind("}")
body = ",\n \"figure_anim\": " + json.dumps(anim, indent=1).replace("\n", "\n ") + "\n"
out = s[:i] + body + s[i:]
d = json.loads(out)
open(path, "w").write(out)
print("inserted, steps:", len(d["figure_anim"]["steps"]))