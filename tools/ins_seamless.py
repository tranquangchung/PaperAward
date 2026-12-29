import json

P = "data/papers/speech/seamless-arxiv2023.json"
anim = {
    "figure": "assets/figs/seamless-arxiv2023/fig3.png",
    "source": "Figure 3 of the paper",
    "steps": [
        {"caption": "SeamlessM4T v2 in one view: encoders on the left, a central unit-upconversion chain, a vocoder on top, and a training teacher on the right.", "focus": []},
        {"caption": "Speech input becomes 80-bin Mel-Filterbanks features, then the w2v-BERT 2.0 Conformer speech encoder turns them into speech representations.", "focus": [[0.35, 0.49, 0.48, 0.97]]},
        {"caption": "In parallel, a Transformer text encoder, also SeamlessM4T-NLLB, encodes the input text.", "focus": [[0.20, 0.63, 0.34, 0.97]]},
        {"caption": "Text embeddings move up the chain: subword-length T2U encoder, subword-to-character upsampler, character-to-unit upsampler, and the unit duration predictor sets unit lengths.", "focus": [[0.50, 0.56, 0.67, 0.88]]},
        {"caption": "A NAR unit decoder refines the units, and the HiFi-GAN unit-vocoder renders them as the translated speech waveform.", "focus": [[0.50, 0.35, 0.68, 0.44], [0.50, 0.02, 0.68, 0.31]]},
        {"caption": "The Transformer text decoder, again SeamlessM4T-NLLB, generates the translated text output.", "focus": [[0.26, 0.16, 0.40, 0.31]]},
        {"caption": "Takeaway: one shared model covers every direction - the Aligner supervises text-to-unit alignment while a teacher T2U provides pseudo-labels.", "focus": [[0.68, 0.49, 0.81, 0.71], [0.83, 0.35, 0.995, 0.94]]}
    ]
}

s = open(P).read()
assert s.count('"figure_anim"') == 0, "key already present"
i = s.rstrip().rfind("}")
body = ",\n \"figure_anim\": " + json.dumps(anim, indent=1).replace("\n", "\n ") + "\n"
s2 = s[:i] + body + s[i:]
open(P, "w").write(s2)

d = json.load(open(P))
assert "figure_anim" in d and len(d["figure_anim"]["steps"]) == 7
print("inserted OK")