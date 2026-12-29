import json
P = "data/papers/vision/objects-sound-eccv2017.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/objects-sound-eccv2017/fig4.png",
    "source": "Figure 4 of the paper",
    "steps": [
        {"caption": "AVOL-Net aligns sound and vision without labels: two subnetworks embed a video "
         "frame and a sound clip, then compare them at every location.",
         "focus": None},
        {"caption": "The audio path: one second of 48 kHz sound becomes a log-spectrogram, which the "
         "Audio ConvNet encodes into features.",
         "focus": [[0.455, 0.60, 0.71, 0.96]]},
        {"caption": "In parallel, the Image ConvNet encodes the frame into 14x14 visual features; two "
         "1x1 convolutions refine them.",
         "focus": [[0.185, 0.455, 0.44, 0.96]]},
        {"caption": "Alignment happens bottom-up: all pairwise scalar products compare the two "
         "embeddings at every location, then conv7 and sigmoid shape each score.",
         "focus": [[0.30, 0.24, 0.61, 0.44]]},
        {"caption": "The yes/no branch answers a single question: does the sound in this clip "
         "correspond to this frame?",
         "focus": [[0.29, 0.0, 0.575, 0.15]]},
        {"caption": "The key result: matching locations light up in the heatmap, localizing the object "
         "making the sound with no labels at all.",
         "focus": [[0.60, 0.15, 0.80, 0.39]]},
    ],
}
with open(P, "w") as f:
    json.dump(d, f, indent=1, ensure_ascii=False)
    f.write("\n")
print("added figure_anim,", len(d["figure_anim"]["steps"]), "steps")