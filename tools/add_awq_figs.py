#!/usr/bin/env python3
"""Replace the broken 5-entry paper_figures list in awq-mlsys2024.json
with a clean 8-entry set. Asserts current state before touching anything."""
import json
import os
import sys

PAPER = "data/papers/nlp/awq-mlsys2024.json"
PREFIX = "assets/figs/awq-mlsys2024/"

PF = [
    {
        "file": PREFIX + "fig1.png",
        "label": "Figure 1",
        "section": "idea",
        "what_to_see": "Left: TinyChat devices (Jetson Orin Nano computer, Raspberry Pi); middle: fp16 to int4 weights shrink through AWQ; right: deployments on MacBook, AI PC.",
        "caption": "Figure 1. We introduce AWQ, a versatile weight quantization method for LLM. To implement AWQ, we developed TinyChat to deploy 4-bit quantized LLMs into various edge platforms, achieving a 3-4× performance boost compared to FP16. Notably, we’ve also manufactured a TinyChat computer, powered by TinyChat, which contains an NVIDIA Jetson Orin Nano with only 8GB of memory and 15W power consumption. Demo: https://youtu.be/z91a8DrfgEw.",
    },
    {
        "file": PREFIX + "fig2.png",
        "label": "Figure 2",
        "section": "method",
        "what_to_see": "Left: naive INT3 gives PPL 43.2; middle: keeping 1% activation-salient weights in FP16 drops PPL to 13.0 but is hardware-inefficient; right: AWQ per-channel scaling matches 13.0 at INT3.",
        "caption": "Figure 2. We observe that we can find 1% of the salient weights in LLMs based on the activation distribution (middle). Keeping the salient weights in FP16 can significantly improve the quantized performance (PPL from 43.2 (left) to 13.0 (middle)), but the mixed-precision format is not hardware-efficient. We follow the activation-awareness principle and propose AWQ (right). AWQ performs per-channel scaling to protect the salient weights and reduce quantization error. We measure the perplexity of OPT-6.7B under INT3-g128 quantization.",
    },
    {
        "file": PREFIX + "fig3.png",
        "label": "Figure 3",
        "section": "idea",
        "what_to_see": "Left: pie shows generation takes 310 ms vs 10 ms context; middle: generation sits at arithmetic intensity near zero, memory-bound; right: weights load 79×/1700× more than activations.",
        "caption": "Figure 3. Bottleneck analysis for Llama-2-7B on NVIDIA RTX 4090. Left: In on-device LLM applications, generation stage is much slower than the context stage. Middle: The generation stage is memory bound and has low arithmetic intensity. W4A16 quantization can effectively improve the arithmetic intensity by 4×. Right: The amount of weight access is orders of magnitude larger than the amount of activation access. Thus, weight-only quantization is more effective for on-device LLMs.",
    },
    {
        "file": PREFIX + "fig4.png",
        "label": "Figure 4",
        "section": "method",
        "what_to_see": "128-bit mask 0x0F…0F unpacks packed 4-bit weights into bytes with AND/shift; latency bars show packing cuts cost, e.g. 2482→1172 and 1172→954.",
        "caption": "Figure 4. SIMD-aware weight packing for ARM NEON with 128-bit SIMD units. Original weights are reordered and packed to align with the bit width so that the weights can be unpacked into bytes at runtime using AND and shift bitwise operations with a 128-bit mask.",
    },
    {
        "file": PREFIX + "fig5.png",
        "label": "Figure 5",
        "section": "results",
        "what_to_see": "Blue win bars: AWQ wins 23 on Vicuna-7B and 22 on 13B, versus 6 and 14 for RTN and 4 and 17 for GPTQ; red loss bars shrink accordingly.",
        "caption": "Figure 5. Comparing INT3-g128 quantized Vicuna models with FP16 counterparts under GPT-4 evaluation protocol (Chiang et al., 2023). More winning cases (in blue) indicate better performance. AWQ consistently improves the quantized performance compared to RTN and GPTQ (Frantar et al., 2022), showing generalization to instruction-tuned models.",
    },
    {
        "file": PREFIX + "fig8.png",
        "label": "Figure 8",
        "section": "results",
        "what_to_see": "Left: perplexity vs calibration size — AWQ (orange) beats GPTQ (green) with far fewer sequences. Right: table shows AWQ's cross-distribution perplexity rise is only 0.5-0.6.",
        "caption": "Figure 8. Left: AWQ needs a much smaller calibration set to reach a good quantized performance. It can achieve better perplexity using 10× smaller calibration set compared to GPTQ. Right: Our method is more robust to the calibration set distribution. Overall, using the same calibration and evaluation distribution works the best (PubMed-PubMed, Enron-Enron). But when using a different calibration distribution (PubMed-Enron, Enron-PubMed), AWQ only increases the perplexity by 0.5-0.6, while GPTQ has 2.3-4.9 worse perplexity. All experiments are done with the OPT-6.7B model under INT3-g128 quantization.",
    },
    {
        "file": PREFIX + "fig9.png",
        "label": "Figure 9",
        "section": "results",
        "what_to_see": "Tokens/sec bars: AWQ W4A16 (dark red) lifts Llama-2-13B from FP16-OOM to 110 on the 4090 and makes 13B fit on the 8GB 4070 laptop.",
        "caption": "Figure 9. TinyChat provides a turn-key solution to transform the theoretical memory footprint reduction into a quantifiable speedup. As a result, TinyChat is up to 3.9× and 3.5× faster than the FP16 implementation from Huggingface on 4090 (desktop GPU) and Orin (mobile GPU), respectively. AWQ also democratizes Llama-2-13B deployment on laptop GPUs (4070) with merely 8GB memory.",
    },
    {
        "file": PREFIX + "fig10.png",
        "label": "Figure 10",
        "section": "results",
        "what_to_see": "Tokens/sec on Jetson Orin: TinyChat (dark red) tops every model — 39.1 on Llama-2-7B vs 22.5 AutoGPTQ; right: even Raspberry Pi runs OPT-1.3B at 3.0 tokens/sec.",
        "caption": "Figure 10. TinyChat offers 1.2-3.0× speedup over existing systems when running 4-bit quantized Llama models on NVIDIA Jetson Orin. It also supports a diverse range of general-purpose and coding-specific LLMs with at least 2.6× speedup over AutoGPTQ, which also supports all these workloads. Moreover, TinyChat seamlessly operates on Raspberry Pi and enables the deployment of LLMs with up to 7 billion parameters on extremely resource-constrained IoT devices.",
    },
]


def main():
    raw = open(PAPER, encoding="utf-8").read()
    data = json.loads(raw)
    old = data.get("paper_figures")
    # Refuse unless the current list is exactly the broken 5-entry one we inspected.
    expect_labels = ["Figure 2", "Figure 3", "Figure 4", "Figure 8", "Figure 9"]
    assert isinstance(old, list) and [e.get("label") for e in old] == expect_labels, (
        "paper_figures changed since inspection - re-inspect, refusing to overwrite"
    )
    # Validate the new entries.
    for e in PF:
        assert os.path.isfile(e["file"]), "missing asset: " + e["file"]
        assert e["section"] in ("idea", "method", "results"), e["label"]
        n = len(e["what_to_see"].split())
        assert n <= 35, f"{e['label']} what_to_see is {n} words"
        assert e["caption"].startswith("Figure "), e["label"]
    # Splice-replace the value of "paper_figures".
    key_idx = raw.find('"paper_figures"')
    assert key_idx != -1, "key not found"
    colon = raw.find(":", key_idx)
    start = colon + 1
    while raw[start] in " \t\n\r":
        start += 1
    dec = json.JSONDecoder()
    _, val_end = dec.raw_decode(raw, start)
    out = raw[:start] + json.dumps(PF, ensure_ascii=False, indent=2) + raw[val_end:]
    json.loads(out)  # validity check
    open(PAPER, "w", encoding="utf-8").write(out)
    print(f"OK: replaced {len(old)} entries with {len(PF)} paper_figures entries")


if __name__ == "__main__":
    sys.exit(main())