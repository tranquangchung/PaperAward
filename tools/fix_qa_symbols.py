#!/usr/bin/env python3
"""One-off: convert qwen-audio key_equations symbols to {symbol, meaning} objects."""
import json

P = "data/papers/speech/qwen-audio-arxiv2023.json"
d = json.load(open(P))

SYMS = {
    0: [
        (r"$x_t$", "the t-th text token being predicted"),
        (r"$\boldsymbol{x}_{<t}$", "all previous text tokens, tags included"),
        (r"$\boldsymbol{a}$", "the input audio waveform"),
        (r"$\mathrm{Encoder}_{\phi}$", "Whisper-large-v2 audio encoder; $\\phi$ its trainable parameters"),
        (r"$\theta$", "the Qwen-7B LLM's trainable parameters"),
    ],
    1: [
        (r"$\boldsymbol{a}$", "raw audio waveform"),
        (r"$16\,\mathrm{kHz}$", "Whisper's sampling rate"),
        (r"$\mathrm{Mel}_{80}$", "80-channel mel-spectrogram, 25 ms window, 10 ms hop"),
        (r"$\text{pool}\times 2$", "stride-two pooling halving the frame rate"),
        (r"$40\,\mathrm{ms}$", "audio span covered by one encoder output frame"),
    ],
    2: [
        (r"$w_i$", "the i-th transcribed word"),
        (r"$\langle s_i \rangle$", "start-time token predicted before $w_i$"),
        (r"$\langle e_i \rangle$", "end-time token predicted after $w_i$"),
        (r"$\cdots$", "repetition over the whole utterance"),
    ],
}

for eq, pairs in SYMS.items():
    d["key_equations"][eq]["symbols"] = [{"symbol": s, "meaning": m} for s, m in pairs]

with open(P, "w") as f:
    json.dump(d, f, ensure_ascii=False, indent=2)
    f.write("\n")
print("symbols fixed")