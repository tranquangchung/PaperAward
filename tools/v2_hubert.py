"""HuBERT (TASLP 2021) -> SPEC_V2 fields."""
from v2_apply import apply

TLDR = ("HuBERT pretrains BERT-style on hidden units: k-means clusters of a previous iteration's "
        "features label the audio, and the model predicts the labels at masked spans. Two iterations "
        "beat wav2vec 2.0 from 10-minute to 960-hour fine-tuning.")

KEY_EQS = [
    {
        "latex": "L_m = \\sum_{t \\in M} \\log p_f(z_t \\mid \\tilde{X}, t)",
        "explanation": "Equation 1 of the paper: the masked prediction loss. Only frames in the masked set $M$ (spans of length $l = 10$ starting at $p = 8\\%$ of chosen positions, SpanBERT/wav2vec 2.0 style) contribute; $z_t$ is the k-means hidden unit at frame $t$ and $\\tilde{X}$ is the corrupted waveform. Predicting masked frames only forces the model to reconstruct phonetic content from context — the speech analogue of BERT's [MASK] objective — and the ablation shows this restriction is what makes learning from noisy clusters stable.",
        "intuition": "Only the masked frames are graded, so the model must rebuild speech from context — fill-in-the-blank for sound.",
        "symbols": [
            {"symbol": "M", "meaning": "Set of masked frame indices"},
            {"symbol": "z_t", "meaning": "Hidden-unit label at frame t from k-means"},
            {"symbol": "\\tilde{X}", "meaning": "Corrupted waveform with masked spans"},
            {"symbol": "f", "meaning": "The masked prediction model"},
            {"symbol": "l=10, p=8\\%", "meaning": "Span length and mask-start probability"},
        ],
    },
    {
        "latex": "L = \\alpha L_m + (1 - \\alpha) L_u, \\qquad \\alpha = 1 \\text{ (default)}",
        "explanation": "The full pre-training objective mixes the masked loss $L_m$ with an unmasked loss $L_u$ over the remaining frames. The default $\\alpha = 1$ discards unmasked prediction. Table V shows why: with poor MFCC targets, $\\alpha = 0.5$ raises dev-other WER from 17.86 to 29.57 and $\\alpha = 0$ to 96.37, while the supervised chenone teacher (PNMI 0.809) prefers including unmasked frames (9.16 at $\\alpha = 0.5$ vs 10.38 at $\\alpha = 1$). Masked-only prediction is the robust choice when teacher quality is unknown.",
        "intuition": "Blend masked and unmasked grading; α=1 (masked only) stays robust even when the teacher is bad.",
        "symbols": [
            {"symbol": "\\alpha", "meaning": "Weight on the masked loss (default 1)"},
            {"symbol": "L_m", "meaning": "Cross-entropy on masked frames"},
            {"symbol": "L_u", "meaning": "Cross-entropy on unmasked frames"},
        ],
    },
]

FIELDS = {
    "one_liner": "HuBERT invents its own tokens: k-means clusters of its own features, predicted at masked spans — two iterations match or beat wav2vec 2.0.",
    "keywords": [
        {"term": "hidden units", "meaning": "k-means clusters of network features, used as a token vocabulary", "foundation": "self-supervised-learning"},
        {"term": "masked prediction", "meaning": "predict targets only at masked spans", "foundation": "masked-prediction"},
        {"term": "span masking", "meaning": "mask contiguous runs: length 10, start prob 8%"},
        {"term": "iterative refinement", "meaning": "re-cluster on the previous iteration's features; labels improve each round"},
        {"term": "soft nearest-neighbor", "meaning": "softmax over cosine similarity to unit embeddings at τ=0.1"},
        {"term": "PNMI", "meaning": "phone-normalized mutual information; measures teacher quality"},
        {"term": "CTC fine-tuning", "meaning": "add a CTC head and fine-tune on labeled speech", "foundation": "ctc"},
    ],
    "time_to_read": {"quick": 5, "full": 15},
    "read_first": ["wav2vec2-neurips2020"],
    "read_next": ["data2vec-icml2022", "beats-icml2023"],
    "diagram": {
        "mermaid": ("flowchart TD\n"
                    "    A[\"Waveform (16 kHz)\"] --> B[\"CNN encoder (320x downsample)\"]\n"
                    "    B --> C[\"Transformer encoder\"]\n"
                    "    C --> D[\"k-means over previous iteration's features: 100 units\"]\n"
                    "    D --> E[\"Hidden-unit labels\"]\n"
                    "    C --> F[\"Mask spans l=10 at p=8%\"]\n"
                    "    F --> G[\"Predict labels at masked frames only\"]\n"
                    "    E --> G\n"
                    "    G --> H[\"Retrain and re-cluster: 2 iterations\"]"),
        "caption": "Read top to bottom: the model's own past features become this round's answer key, then get masked and predicted.",
    },
    "idea_in_5": ("Speech has no word boundaries and no lexicon, so BERT's masked tokens don't exist. "
                  "HuBERT manufactures its own tokens: run k-means over the network's own features to get hidden units. "
                  "The model then predicts those units at masked spans, forcing acoustic and language learning at once. "
                  "Labels come from the previous iteration, so quality improves each round. "
                  "Two iterations beat wav2vec 2.0 on both LibriSpeech and Libri-light."),
    "analogy": ("Like learning vocabulary by rereading your own glossary: the first pass writes crude definitions, "
                "the second pass — using improved understanding — rewrites them more precisely. "
                "The break: HuBERT's k-means labels come from its own previous-iteration features, so each loop "
                "sharpens both the units and the model predicting them."),
    "toy_example": ("## Building a hidden-unit vocabulary\n\n"
                    "1. Take a waveform, run a CNN + Transformer, and record each frame's feature vector h_t.\n"
                    "2. Run k-means with **C = 100** clusters (the paper's default) over those features — each cluster is a \"hidden unit\".\n"
                    "3. Mask **spans** (length 10, started at 8% of frames) and ask the model to predict the hidden-unit label at each masked frame — the answer key exists because clustering ran first.\n"
                    "4. **Real numbers:** MFCC-based units score PNMI 0.255; units from iteration-2 HuBERT features reach ≈0.70.\n"
                    "5. Iterate: retrain on the better labels, re-cluster the new features, repeat.\n\n"
                    "(C = 100, l = 10 and p = 8% are real; the framing is the toy part.)"),
    "walkthrough": [
        {"title": "Bootstrap with MFCC units", "what": "k-means (C=100) on MFCCs gives the first hidden units; train with spans l=10, p=8%.", "why": "A crude vocabulary starts the loop."},
        {"title": "Re-cluster own features", "what": "Run k-means over iteration-1 features; those labels become iteration-2 targets.", "why": "Better features discover better units."},
        {"title": "Grade masked spans only", "what": "Softmax over cosine similarities to unit embeddings (τ=0.1); loss on masked frames only.", "why": "Masked-only forces acoustic and language learning."},
        {"title": "Fine-tune for ASR", "what": "Attach a CTC head; fine-tune on labeled speech, decode with a fused Transformer LM.", "why": "X-Large hits 6.8 test-other WER with 10-min labels."},
    ],
    "pseudocode": ("def hubert_step(wav, model, feats_prev, C=100, span=10, p=0.08):   # 16 kHz audio, 320x CNN downsample\n"
                   "    # Step 1 - targets: k-means over the previous iteration's features (iteration 1: MFCCs)\n"
                   "    units = kmeans(feats_prev, C).labels            # hidden-unit id per frame\n"
                   "    # Step 2 - mask spans: p=8% of frames start a masked span of l=10 steps\n"
                   "    masked, M = mask_spans(wav, span=span, p=p)\n"
                   "    h = model.encoder(masked)                       # Transformer over 20ms frames\n"
                   "    # Step 3 - softmax over cos(h, unit embeddings)/tau, tau=0.1; loss on masked frames only\n"
                   "    logits = (h @ unit_emb.T) / 0.1\n"
                   "    loss = cross_entropy(logits[M], units[M])\n"
                   "    # Step 4 - update; re-extract features for the next iteration's k-means\n"
                   "    update(loss)\n"
                   "    return units"),
    "results_table": {
        "caption": "LibriSpeech WER (%) with only 10 minutes of labeled fine-tuning data.",
        "columns": ["Model", "Pretrain", "LM", "dev-clean", "dev-other", "test-clean", "test-other"],
        "rows": [
            ["wav2vec 2.0 Base", "LS-960", "4-gram", "8.9", "15.7", "9.1", "15.6"],
            ["HuBERT Base", "LS-960", "4-gram", "9.1", "15.0", "9.7", "15.3"],
            ["wav2vec 2.0 Large", "LL-60k", "Transformer", "4.6", "7.9", "4.8", "8.2"],
            ["HuBERT Large", "LL-60k", "Transformer", "4.3", "7.0", "4.7", "7.6"],
            ["HuBERT X-Large", "LL-60k", "Transformer", "4.4", "6.1", "4.6", "6.8"],
        ],
        "source": "Table II",
    },
    "metrics": [
        {"name": "WER", "meaning": "word errors per 100 words on LibriSpeech dev/test", "better": "lower", "context": "X-Large: 6.1 dev-other / 6.8 test-other at 10-min labels (Table II)"},
        {"name": "PNMI", "meaning": "share of phone uncertainty a clustering removes", "better": "higher", "context": "MFCC units 0.255 vs iteration-2 features ≈0.70 (Figure 2)"},
        {"name": "Relative WER reduction", "meaning": "percent improvement over the previous model size", "better": "higher", "context": "X-Large cuts dev-other 19% vs Large on LL-60k"},
    ],
    "results_takeaways": [
        {"claim": "Better targets come from the model itself, not better clustering.", "evidence": "MFCC units score PNMI 0.255; iteration-2 HuBERT features reach ≈0.70.", "source": "Figure 2"},
        {"claim": "Masked-only prediction is the robust default.", "evidence": "With MFCC targets, α=1 gives 17.86 dev-other WER vs 29.57 at α=0.5 and 96.37 at α=0.", "source": "Table V"},
        {"claim": "1B parameters cut dev-other WER 19% relative.", "evidence": "X-Large 6.1 vs Large 7.0 at 10-min labels on LL-60k.", "source": "Table II"},
    ],
    "remember": [
        "HuBERT's tokens are k-means clusters of its own features, not words.",
        "Loss lands on masked spans only — that forces language learning.",
        "Targets are re-clustered each iteration; quality compounds over rounds.",
    ],
    "self_check": [
        {"q": "Why does HuBERT mask spans instead of single frames?", "a": "A lone masked frame is trivially guessable from neighbors; spans force long-range inference."},
        {"q": "What does α control in the loss?", "a": "Weight on masked frames: α=1 grades masked only, α=0 grades unmasked only (which just mimics the clustering)."},
        {"q": "Why can bad k-means labels still work?", "a": "Consistency matters more than correctness — the model learns one fixed partition well."},
    ],
    "prerequisites_v2": [
        {"concept": "Self-supervised learning", "one_line": "learn from unlabeled data via a pretext task", "learn": "self-supervised-learning"},
        {"concept": "Masked prediction", "one_line": "predict hidden parts of the input from context", "learn": "masked-prediction"},
        {"concept": "Transformer", "one_line": "attention-based sequence model", "learn": "transformer"},
        {"concept": "Embeddings", "one_line": "learned vectors standing for discrete items", "learn": "embeddings"},
        {"concept": "CTC", "one_line": "loss aligning frames to transcripts without boundaries", "learn": "ctc"},
    ],
}

if __name__ == "__main__":
    apply("data/papers/speech/hubert-taslp2021.json", FIELDS, tldr=TLDR, key_equations=KEY_EQS)