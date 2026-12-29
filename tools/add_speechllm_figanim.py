import json

P = "data/papers/speech/speechllm-xl-icassp2025.json"
with open(P) as f:
    d = json.load(f)
assert d.get("figure_anim") is None, "figure_anim already set"

fig = d["paper_figures"][0]
source = fig["caption"]  # verbatim from paper_figures

d["figure_anim"] = {
    "figure": fig["file"],
    "source": source,
    "steps": [
        {
            "caption": "Overview of SpeechLLM-XL in three panels. (A) The model: audio encoder tiles at the bottom, interleaved in the LLM decoder row, with the CE loss on top. (B) The limited attention window in the LLM decoder. (C) CTC forced alignment between audio and text.",
            "focus": None,
        },
        {
            "caption": "Panel A: the audio sequence is processed in static-length chunks. The audio encoder emits alphabet tiles a–l (bottom row), while the text embedding layer emits the six number tiles 1–6. According to the audio–text alignment they are interleaved in the LLM decoder row — e.g. a b c d, then the green 1, then e f g h — and the dashed vertical lines mark chunk boundaries.",
            "focus": [[0.0, 0.0, 0.37, 1.0]],
        },
        {
            "caption": "Panel A, top: the model is trained for next-token prediction. Each chunk ends with a trailing `` (EOS) tile in the CE loss row — here the first chunk a b c d 1 produces the loss tile ``1 $`` — and the grey arrows show the decoder tiles that feed each CE loss tile.",
            "focus": [[0.0, 0.0, 0.19, 0.55]],
        },
        {
            "caption": "Panel B: a limited attention window reduces computation. Token 4 in layer 2 only attends to the previous chunk plus the current chunk — {a, b, c, d, 1, e, f, g, h, 2, 3, 4} — drawn as the lines converging on the green 4 tile; token 6 attends further back. The dashed lines are chunk boundaries.",
            "focus": [[0.39, 0.0, 0.70, 1.0]],
        },
        {
            "caption": "Panel C: during training the audio–text alignment is computed with a CTC forced aligner. The staircase rises across the horizontal audio tiles a–l as more text tokens 1–6 (vertical stack, left) get aligned; the dashed lines mark where each chunk boundary falls in audio and text.",
            "focus": [[0.70, 0.0, 1.0, 1.0]],
        },
    ],
}

with open(P, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")