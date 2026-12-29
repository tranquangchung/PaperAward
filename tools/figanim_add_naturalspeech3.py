import json

P = "data/papers/speech/naturalspeech3-arxiv2024.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/naturalspeech3-arxiv2024/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {
            "caption": "FACodec factorizes speech into separate attribute streams: one encoder produces a latent representation, three vector-quantized branches capture prosody, content, and acoustic detail, and a timbre extractor captures the voice; the pieces are recombined by a decoder that resynthesizes the speech."
        },
        {
            "caption": "The input waveform passes through the encoder into a single latent representation that feeds all four factorization branches at once.",
            "focus": [[0.0, 0.2, 0.27, 0.8]]
        },
        {
            "caption": "The prosody branch quantizes prosodic patterns with a vector-quantization layer. Gradient reversal strips phone information out of this stream while normalized pitch supervision keeps it purely prosodic, yielding the prosody tokens $z_p$.",
            "focus": [[0.27, 0.04, 0.73, 0.36]]
        },
        {
            "caption": "The content branch works in mirror image: phone supervision keeps linguistic content here, while a gradient reversal layer removes normalized pitch, producing content tokens $z_c$ that carry no prosody.",
            "focus": [[0.27, 0.32, 0.73, 0.6]]
        },
        {
            "caption": "The acoustic detail branch keeps everything the other branches discard, with gradient reversal against both phone and pitch targets, so it specializes in speaker- and channel-specific acoustic texture, giving tokens $z_d$.",
            "focus": [[0.27, 0.53, 0.73, 0.8]]
        },
        {
            "caption": "The timbre extractor is supervised directly by speaker labels, isolating voice identity as its own embedding.",
            "focus": [[0.27, 0.76, 0.73, 0.99]]
        },
        {
            "caption": "The token streams are summed and fed through the decoder with conditional layer normalization steered by the speaker embedding, while a final gradient reversal layer keeps speaker information out of the other tokens; the output is a resynthesized waveform.",
            "focus": [[0.72, 0.04, 1.0, 0.99]]
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")