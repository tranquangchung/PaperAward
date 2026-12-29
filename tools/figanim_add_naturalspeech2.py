import json

P = "data/papers/speech/naturalspeech2-iclr2024.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/naturalspeech2-iclr2024/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "NaturalSpeech 2 overview: text is encoded into phonemes, predicted prosody conditions a latent diffusion model, and a neural codec turns the generated latent back into a speech waveform."},
        {"caption": "The text side: a phoneme encoder turns the input text into representations, and a duration and pitch predictor refines them with in-context learning into the conditioning vector.",
         "focus": [[0.0, 0.5, 0.35, 0.92]]},
        {"caption": "The conditioning vector feeds the latent diffusion model, which generates the speech latent directly in a single pass, avoiding the slow iterative sampling of earlier diffusion TTS systems.",
         "focus": [[0.08, 0.34, 0.62, 0.56]]},
        {"caption": "On the analysis side, the codec encoder maps a real speech waveform into the latent space; it is used only during training, where its latents supervise the diffusion model.",
         "focus": [[0.58, 0.5, 1.0, 0.95]]},
        {"caption": "At inference the generated latent is decoded by the codec decoder back into a waveform, producing the final speech output end to end.",
         "focus": [[0.58, 0.04, 1.0, 0.42]]},
        {"caption": "The legend separates training-only paths (dashed) from paths used at both training and inference (solid); circled IC marks the in-context-learning components.",
         "focus": [[0.0, 0.0, 0.32, 0.28]]}
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")