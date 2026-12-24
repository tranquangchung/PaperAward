"""SPEC_V2 fields for conformer-interspeech2020.json."""
import sys
sys.path.insert(0, "tools")
from v2_apply import apply

TLDR = ("Conformer fuses self-attention and convolution in one block: attention sees the whole sentence, "
        "convolution sharpens local sound patterns. On LibriSpeech a 118M model hits 1.9%/3.9% WER with "
        "a language model — better than bigger Transformers.")

KEY_EQS = [
    {
        "latex": "\\begin{aligned} \\tilde{x}_i &= x_i + \\tfrac{1}{2}\\,\\mathrm{FFN}(x_i) \\\\ x'_i &= \\tilde{x}_i + \\mathrm{MHSA}(\\tilde{x}_i) \\\\ x''_i &= x'_i + \\mathrm{Conv}(x'_i) \\\\ y_i &= \\mathrm{LayerNorm}\\bigl(x''_i + \\tfrac{1}{2}\\,\\mathrm{FFN}(x''_i)\\bigr) \\end{aligned}",
        "explanation": "The complete Conformer block (Equation 1 of the paper). Four sub-layers in sequence — half-step FFN, multi-headed self-attention, convolution module, half-step FFN — each with a residual connection, the FFNs contributing only half their transformation to the residual (Macaron-style), and a final layernorm closing the block.",
        "intuition": "Four measures per layer: a taste of FFN, a global look, a local sharpen, another taste.",
        "symbols": [
            {"symbol": "x_i", "meaning": "Input frames to block i"},
            {"symbol": "\\mathrm{FFN}", "meaning": "Feed-forward layer, added at half weight (Macaron style)"},
            {"symbol": "\\mathrm{MHSA}", "meaning": "Self-attention: sees the whole utterance"},
            {"symbol": "\\mathrm{Conv}", "meaning": "Gated depthwise convolution: sharpens neighbors"},
            {"symbol": "y_i", "meaning": "Block output, after the closing layernorm"}
        ]
    },
    {
        "latex": "\\eta_{\\text{peak}} = \\frac{0.05}{\\sqrt{d}}",
        "explanation": "Peak learning rate for the Transformer-style schedule used to train all Conformer models: 0.05 divided by the square root of the encoder model dimension d (144 for S, 256 for M, 512 for L), after 10,000 warmup steps. The scaling keeps effective update sizes comparable across the three model sizes.",
        "intuition": "Bigger models take smaller steps: the learning rate shrinks with the square root of width.",
        "symbols": [
            {"symbol": "\\eta_{\\text{peak}}", "meaning": "Peak learning rate after warmup"},
            {"symbol": "d", "meaning": "Encoder model dimension: 144 / 256 / 512"},
            {"symbol": "0.05", "meaning": "The schedule's fixed constant"},
            {"symbol": "\\sqrt{d}", "meaning": "Why wider models need smaller updates"}
        ]
    }
]

FIELDS = {
    "one_liner": "Give a speech model both eyes: attention reads the whole sentence at once, convolution sharpens the local sounds between them.",
    "keywords": [
        {"term": "conformer block", "meaning": "one layer mixing attention, convolution, and two half-FFNs", "foundation": "transformer"},
        {"term": "self-attention", "meaning": "every frame looks at every other frame to build context", "foundation": "attention"},
        {"term": "depthwise convolution", "meaning": "cheap filter mixing neighbors along time, one per channel", "foundation": "convolution"},
        {"term": "Macaron FFN", "meaning": "two half-weight feed-forward layers instead of one full one"},
        {"term": "relative positional encoding", "meaning": "position info as offsets, so any utterance length works"},
        {"term": "filterbank features", "meaning": "the sound picture fed in: 80 frequency bands over time", "foundation": "spectrogram"},
        {"term": "WER", "meaning": "word error rate: share of words the transcript gets wrong", "foundation": "wer"}
    ],
    "time_to_read": {"quick": 5, "full": 25},
    "read_first": ["las-icassp2016", "wav2vec2-neurips2020"],
    "read_next": ["hubert-taslp2021", "whisper-icml2023"],
    "diagram": {
        "mermaid": ("flowchart TD\n"
                    "  A[\"80-dim filterbank frames, 10 ms apart\"] --> B[\"Half-step FFN: a taste of processing\"]\n"
                    "  B --> C[\"Self-attention: read the whole utterance\"]\n"
                    "  C --> D[\"Depthwise convolution: sharpen neighbors, kernel 32\"]\n"
                    "  D --> E[\"Half-step FFN again, then layernorm\"]\n"
                    "  E --> F[\"Stack 16 blocks: Conformer(M), 30.7M params\"]\n"
                    "  F --> G[\"1-layer LSTM transducer decoder\"]\n"
                    "  G --> H[\"Text: 1.9 / 3.9 WER with LM\"]"),
        "caption": "Read top to bottom: one Conformer block, stacked into an encoder, decoded by a tiny LSTM. Attention first, convolution after — an order chosen by ablation."
    },
    "idea_in_5": ("Speech recognition needed two kinds of context at once: what sounds connect across the whole "
                  "sentence, and how tiny sound patterns shape each other. Transformers see the whole sentence but "
                  "blur local details. CNNs sharpen local patterns but need many layers to see far. Conformer stacks "
                  "attention and a small convolution in one block, attention first. On LibriSpeech it set a new "
                  "record, and a 30M model beat a 139M one."),
    "analogy": ("Like editing a photo: zoom out to judge the whole composition, then zoom in to sharpen edges. "
                "Conformer does both in one pass, attention first, convolution after. The break: that order came "
                "from experiments, not taste."),
    "toy_example": ("## One Conformer block on a toy frame\n\n"
                    "Take one frame of the sound picture: **[1.0, −2.0]** (toy numbers).\n\n"
                    "1. **Half-step FFN.** The FFN wants to add [0.8, −0.4]; Macaron adds only half: [0.4, −0.2]. New frame: **[1.4, −2.2]**.\n"
                    "2. **Attention.** This frame also looks at all ~1000 frames of a 10-second clip and blends in what relates.\n"
                    "3. **Convolution.** A filter 32 frames wide (~0.3 s, real kernel size) smooths each channel across neighbors.\n"
                    "4. **Half-step FFN again**, then layernorm. One block done.\n"
                    "5. **Stack 16 blocks** (Conformer M, dim 256 — real config) and a 1-layer LSTM decoder writes text.\n\n"
                    "(Frame values [1.0, −2.0] and the FFN output are toy; kernel 32, 16 blocks, and dim 256 are real.)\n"),
    "walkthrough": [
        {"title": "Frame the sound",
         "what": "Turn audio into 80-dim filterbank frames, one every 10 ms.",
         "why": "Frames are the tokens the Transformer reads."},
        {"title": "Process in a block",
         "what": "Half-FFN, then attention, then convolution, then half-FFN again.",
         "why": "Attention sees far; convolution sharpens locally."},
        {"title": "Stack the blocks",
         "what": "Repeat the block 16–17 times; sizes S/M/L sweep parameters.",
         "why": "Size was chosen inside fixed budgets by search."},
        {"title": "Decode with a transducer",
         "what": "A 1-layer LSTM decoder emits characters; RNN-T loss trains all.",
         "why": "No frame-level alignment needed for training."}
    ],
    "pseudocode": {
        "lang": "python",
        "code": ("def asr(wav):                                          # 10 s clip, 16 kHz\n"
                 "    # Step 1 - 80-dim filterbank frames, one every 10 ms\n"
                 "    x = filterbank(wav, n_mel=80, hop_ms=10)\n"
                 "    for _ in range(16):                                 # Step 3 - stack (M: 16 layers, dim 256)\n"
                 "        # Step 2 - Macaron block: half-weight FFN first\n"
                 "        x = x + 0.5 * ffn(x)                            # expansion 4, Swish, pre-norm\n"
                 "        x = x + mhsa(x)                                 # relative position encoding\n"
                 "        # Step 2 - then gated depthwise conv (kernel 32), then half-FFN + norm\n"
                 "        x = x + conv(x)                                 # pointwise x2 -> GLU -> depthwise -> BN+Swish\n"
                 "        x = layer_norm(x + 0.5 * ffn(x))\n"
                 "    # Step 4 - 1-layer LSTM decoder; RNN-T loss, 970 h LibriSpeech + SpecAugment\n"
                 "    return transducer_loss(lstm_decoder(x), text)"),
        "caption": "Each '# Step N' comment matches step N above."
    },
    "results_table": {
        "caption": "LibriSpeech WER % (test-clean / test-other), lower is better. 'LM' = shallow fusion with an external LSTM language model.",
        "columns": ["Model", "Params (M)", "No LM", "With LM"],
        "rows": [
            ["Transformer Transducer", "139", "2.4 / 5.6", "2.0 / 4.6"],
            ["ContextNet(S)", "10.8", "2.9 / 7.0", "2.3 / 5.5"],
            ["ContextNet(L)", "112.7", "2.1 / 4.6", "1.9 / 4.1"],
            ["Conformer(S)", "10.3", "2.7 / 6.3", "2.1 / 5.0"],
            ["Conformer(M)", "30.7", "2.3 / 5.0", "2.0 / 4.3"],
            ["Conformer(L)", "118.8", "2.1 / 4.3", "1.9 / 3.9"]
        ],
        "source": "Table 2"
    },
    "metrics": [
        {"name": "WER", "meaning": "word error rate: (substitutions + deletions + insertions) / words", "better": "lower",
         "context": "LibriSpeech test-clean vs test-other; Conformer(L): 2.1/4.3 without LM, 1.9/3.9 with."},
        {"name": "parameters", "meaning": "number of learned weights; fewer means cheaper to run", "better": "lower",
         "context": "Conformer(M) at 30.7M already beat the 139M Transformer Transducer."}
    ],
    "results_takeaways": [
        {"claim": "The hybrid beats both pure families.",
         "evidence": "Conformer(L) reached 1.9%/3.9% WER with LM, beating the 139M Transformer Transducer (2.0%/4.6%) with fewer parameters.",
         "source": "Table 2"},
        {"claim": "Size-matched comparisons favor the mix, not just scale.",
         "evidence": "Conformer(S) at 10.3M beat ContextNet(S) at 10.8M by 0.7 WER on test-other (6.3 vs 7.0); Conformer(M) at 30.7M beat the 139M Transformer Transducer.",
         "source": "Table 2"},
        {"claim": "Ingredient importance was measured, not guessed.",
         "evidence": "At fixed parameter count, relative positional encoding was the biggest single contributor (test-other 4.3 → 5.6 without it); convolution and the Macaron FFN pair each added more too.",
         "source": "Table 3"}
    ],
    "remember": [
        "Attention sees the whole utterance; convolution sharpens local sounds.",
        "Convolution goes after attention — the order was ablated, not guessed.",
        "Half-step FFNs at equal parameters beat one full FFN."
    ],
    "self_check": [
        {"q": "Why does Conformer put convolution after attention, not before or in parallel?",
         "a": "The paper tested all three at equal parameters (Table 4, dev-other WER). Convolution-after gave 4.4; convolution-before 4.5; parallel branches 4.9; lightweight convolutions 4.8. The reading: attention first selects relevant content, then the small filter refines it locally."},
        {"q": "What does the 'disentangling' ablation control for?",
         "a": "Parameter count. Each variant — drop convolution, single FFN, no relative positions, ReLU instead of Swish — keeps the same budget, so WER changes measure the ingredient's value, not the model's size. Relative positional encoding mattered most (test-other 4.3 → 5.6 without it)."},
        {"q": "Why did the 30M model matter more than the 118M headline?",
         "a": "Conformer(M) at 30.7M already beat the 139M Transformer Transducer, and Conformer(S) at 10.3M beat ContextNet(S). That is evidence the attention+convolution mix scales efficiently — the property on-device ASR needs — rather than just 'bigger is better'."}
    ],
    "prerequisites_v2": [
        {"concept": "Transformers",
         "one_line": "Attention lets every frame look at all others to build context.",
         "learn": "transformer"},
        {"concept": "Self-attention",
         "one_line": "Content-based matching between frames, with heads for different relations.",
         "learn": "attention"},
        {"concept": "Convolution",
         "one_line": "A small filter shared across positions captures local patterns.",
         "learn": "convolution"},
        {"concept": "Transducer / CTC",
         "one_line": "Losses that align frame outputs to text without frame-level labels.",
         "learn": "ctc"},
        {"concept": "WER",
         "one_line": "The score: share of words a transcript gets wrong.",
         "learn": "wer"}
    ]
}

if __name__ == "__main__":
    apply("data/papers/speech/conformer-interspeech2020.json", FIELDS, tldr=TLDR, key_equations=KEY_EQS)