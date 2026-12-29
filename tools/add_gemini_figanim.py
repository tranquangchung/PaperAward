import json

P = "data/papers/nlp/gemini-arxiv2023.json"
d = json.load(open(P))
assert d.get("figure_anim") is None, "figure_anim already set"
fig = d["paper_figures"][0]
source = fig["caption"]

fa = {
    "figure": fig["file"],
    "source": source,
    "steps": [
        {
            "caption": "Overview: Gemini takes one interleaved sequence covering text, audio, images and video, runs it through a single Transformer, and decodes responses that are themselves interleaved text and images.",
            "focus": None,
        },
        {
            "caption": "On the left, four input modalities enter together: text (Aa), audio (the waveform box), images (the picture box) and video (the camera box). Any interleaving of these streams is accepted as input.",
            "focus": [[0.01, 0.0, 0.20, 1.0]],
        },
        {
            "caption": "Whatever the mix of inputs, it is serialized into a single token stream - shown as the row of colored tokens, where each color stands for a token from a different modality - and fed into one shared Transformer backbone.",
            "focus": [[0.19, 0.40, 0.65, 0.62]],
        },
        {
            "caption": "The Transformer output then branches to two decoders: an image decoder that generates image tokens and a text decoder that generates text tokens.",
            "focus": [[0.65, 0.28, 0.88, 0.75]],
        },
        {
            "caption": "The decoded tokens are turned back into media, so a response can interleave images (green box, top right) with text (Aa box, bottom right) - the same multimodal treatment on both sides of the model.",
            "focus": [[0.86, 0.28, 1.0, 0.75]],
        },
    ],
}

d["figure_anim"] = fa
with open(P, "w", encoding="utf-8") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")