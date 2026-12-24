"""SPEC_V2 fields for data2vec-icml2022.json."""
import sys
sys.path.insert(0, "tools")
from v2_apply import apply

TLDR = ("data2vec is one recipe for speech, vision and text: a Transformer predicts, from a masked "
        "input, its EMA teacher's contextualized representations. With 10 minutes of labels it gets "
        "12.3 WER, 20% relative better than wav2vec 2.0.")

KEY_EQS = [
    {
        "latex": "\\Delta \\leftarrow \\tau \\Delta + (1-\\tau)\\,\\theta",
        "explanation": "The teacher parameterization: the EMA weights $\\Delta$ that produce targets are updated toward the student weights $\\theta$ with decay $\\tau$. $\\tau$ is ramped linearly from $\\tau_0$ to $\\tau_e$ over the first $\\tau_n$ updates (speech: 0.999 → 0.9999 over 30k updates), so the teacher adapts quickly early and stabilizes later. EMA updates run in fp32.",
        "intuition": "The teacher is the student, delayed — an average of its past selves.",
        "symbols": [
            {"symbol": "\\Delta", "meaning": "Teacher weights: produce the regression targets"},
            {"symbol": "\\tau", "meaning": "Decay, ramped 0.999 → 0.9999 over 30k updates for speech"},
            {"symbol": "\\theta", "meaning": "Student weights: the network being trained"}
        ]
    },
    {
        "latex": "y_t = \\frac{1}{K}\\sum_{l=L-K+1}^{L} \\hat{a}_t^l",
        "explanation": "The regression target for masked time-step $t$: the average of the normalized outputs $\\hat{a}_t^l$ of the teacher's top $K$ blocks (usually the FFN output before the final residual connection) of an $L$-block network. Multi-layer averaging is a key ingredient — it beats top-layer-only targets (K=1, BYOL-style) in all three modalities, most strongly for speech and NLP. K=8 for speech, K=6 for vision, K=10 for NLP.",
        "intuition": "Average the teacher's top K layers so one target mixes coarse and fine detail.",
        "symbols": [
            {"symbol": "y_t", "meaning": "Regression target at frame t, after normalization"},
            {"symbol": "K", "meaning": "How many top teacher blocks to average (8 for speech)"},
            {"symbol": "L", "meaning": "Total blocks in the Transformer (12 or 24)"},
            {"symbol": "\\hat{a}_t^l", "meaning": "Teacher block l's output at frame t, normalized first"}
        ]
    }
]

FIELDS = {
    "one_liner": "One objective for speech, vision and text: from a masked view, predict your own EMA teacher's representations of the whole input — no discrete units.",
    "keywords": [
        {"term": "EMA teacher", "meaning": "a slower copy of the model that produces the targets", "foundation": "self-supervised-learning"},
        {"term": "contextualized target", "meaning": "a representation built from the whole clip, not one frame"},
        {"term": "masked prediction", "meaning": "guess the hidden frames from the visible ones", "foundation": "masked-prediction"},
        {"term": "multi-layer averaging", "meaning": "average the teacher's top K blocks into one target"},
        {"term": "instance normalization", "meaning": "rescale targets per clip so training cannot collapse", "foundation": "normalization"},
        {"term": "smooth L1 loss", "meaning": "regression loss that shrugs off a few wild outliers"},
        {"term": "Libri-light", "meaning": "60k hours of audiobooks with tiny labeled subsets"}
    ],
    "time_to_read": {"quick": 5, "full": 20},
    "read_first": ["wav2vec2-neurips2020", "hubert-taslp2021"],
    "read_next": ["beats-icml2023"],
    "diagram": {
        "mermaid": ("flowchart TD\n"
                    "  A[\"Unmasked 16kHz speech\"] --> B[\"Teacher: EMA copy of the model\"]\n"
                    "  B --> C[\"Average top K=8 layers, normalize\"]\n"
                    "  C --> D[\"Targets for every frame\"]\n"
                    "  E[\"Mask ~half the frames (spans of 10)\"] --> F[\"Student Transformer reads masked view\"]\n"
                    "  F --> G[\"Regress targets at masked frames\"]\n"
                    "  D -.->|\"answer key\"| G\n"
                    "  G --> H[\"Teacher weights chase student (EMA)\"]\n"
                    "  H -.->|\"repeat\"| B"),
        "caption": "Read top to bottom: the EMA teacher sees everything and produces targets; the student sees masked audio and regresses them; the teacher then chases the student."
    },
    "idea_in_5": ("Every modality had its own self-supervised recipe. data2vec's answer: hide part of the input "
                  "and predict what a slower copy of the model represents about the whole thing. The targets are "
                  "continuous and contextualized, so no k-means units or codebooks are needed. One algorithm wins "
                  "on ImageNet and GLUE. On speech it beats wav2vec 2.0 with only 10 minutes of labels."),
    "analogy": ("Like a student doing practice exams while an older, slower copy of herself writes the answer key "
                "from the full textbook. She sees cut-out pages; the key comes from someone who saw everything. "
                "The break: the key is her own future self, lagging just enough to stay wiser."),
    "toy_example": ("## Guessing what the teacher saw\n\n"
                    "1. A 1-second clip becomes **50 frames** (50 Hz features; real paper number).\n"
                    "2. Hide spans of **10 frames** starting at p=0.065 of positions — roughly **half vanish** "
                    "(real paper numbers).\n"
                    "3. The teacher, seeing all 50 frames, outputs a 768-dim vector per frame; average its top "
                    "**K=8** layers and normalize (real).\n"
                    "4. The student sees only the visible half and must regress the teacher's vectors at hidden frames.\n"
                    "5. **Loss (toy numbers):** at one hidden frame the student is off by 0.4 per dimension; "
                    "L2 over 768 dims gives $768 \\times 0.4^2 \\approx 123$.\n\n"
                    "(50 frames, K=8 and p=0.065 are real; the 0.4 gap and loss 123 are toy.)\n"),
    "walkthrough": [
        {"title": "Two views of one clip",
         "what": "The student gets masked frames; the EMA teacher gets the full unmasked clip.",
         "why": "Full context makes richer, more stable targets."},
        {"title": "Average the teacher's layers",
         "what": "Targets are normalized averages of the teacher's top K blocks (K=8 for speech).",
         "why": "Multi-layer targets beat top-layer-only everywhere."},
        {"title": "Regress at masked frames",
         "what": "The student predicts teacher vectors at masked frames with a regression loss.",
         "why": "No codebook or clustering is needed anywhere."},
        {"title": "Teacher chases student",
         "what": "Teacher weights move toward the student's by exponential moving average each step.",
         "why": "A lagging target avoids collapse and drift."},
        {"title": "Fine-tune with labels",
         "what": "Fine-tune the encoder on a small labeled ASR set; targets are dropped.",
         "why": "Pre-trained features shine with tiny label budgets."}
    ],
    "pseudocode": {
        "lang": "python",
        "code": ("def data2vec_step(wav, student, teacher):   # speech: LS-960, K=8, L2 loss\n"
                 "    # Step 1 - two views: the student masks spans; the teacher sees everything\n"
                 "    x_masked = mask_spans(wav, p=0.065, len=10)   # ~49% of frames hidden\n"
                 "    # Step 2 - teacher encodes the full clip; average its top K=8 blocks, normalize\n"
                 "    a = [block_out(teacher, wav, i) for i in range(L-8, L)]\n"
                 "    y = instance_norm(mean(a))\n"
                 "    # Step 3 - student predicts the target, only at masked frames\n"
                 "    f = student(x_masked)\n"
                 "    loss = l2(f[masked], y[masked])\n"
                 "    # Step 4 - teacher EMA-tracks the student (fp32, tau ramped to 0.9999)\n"
                 "    teacher.theta = 0.9999 * teacher.theta + 0.0001 * student.theta\n"
                 "    return loss"),
        "caption": "Each '# Step N' comment matches step N above."
    },
    "results_table": {
        "caption": "LibriSpeech test-other WER (lower is better) with 4-gram LM decoding, by amount of labeled fine-tuning data.",
        "columns": ["Model", "Size", "Pretrain", "10m", "1h", "10h", "100h", "960h"],
        "rows": [
            ["wav2vec 2.0", "Base", "LS-960", "15.6", "11.3", "9.5", "8.0", "6.1"],
            ["HuBERT", "Base", "LS-960", "15.3", "11.3", "9.4", "8.1", "—"],
            ["data2vec", "Base", "LS-960", "12.3", "9.1", "8.1", "6.8", "5.5"],
            ["wav2vec 2.0", "Large", "LL-60K", "10.3", "7.1", "5.8", "4.6", "3.6"],
            ["HuBERT", "Large", "LL-60K", "10.1", "6.8", "5.5", "4.5", "3.7"],
            ["data2vec", "Large", "LL-60K", "8.4", "6.3", "5.3", "4.6", "3.7"]
        ],
        "source": "Table 2"
    },
    "metrics": [
        {"name": "WER", "meaning": "word error rate: substitutions + deletions + insertions over reference words",
         "better": "lower",
         "context": "Headline: 12.3 on test-other with 10 minutes of labels, 20% relative better than wav2vec 2.0."},
        {"name": "top-1 accuracy", "meaning": "share of ImageNet validation images classified correctly",
         "better": "higher",
         "context": "ViT-B 84.2 and ViT-L 86.6 — single-model state of the art on ImageNet-1K."}
    ],
    "results_takeaways": [
        {"claim": "No discrete units needed: continuous teacher targets win at low resource.",
         "evidence": "data2vec Base gets 12.3 WER at 10 minutes vs wav2vec 2.0's 15.6 and HuBERT's 15.3.",
         "source": "Table 2"},
        {"claim": "The same recipe also tops vision and language.",
         "evidence": "ViT-B 84.2 / ViT-L 86.6 top-1 on ImageNet-1K, and GLUE 82.7 vs the RoBERTa baseline's 82.5.",
         "source": "Tables 1 and 4"},
        {"claim": "Gains shrink as labels grow — this is a low-resource win.",
         "evidence": "At 960h of labels, data2vec Large's 3.7 ties wav2vec 2.0's 3.6 and HuBERT's 3.7.",
         "source": "Table 2"}
    ],
    "remember": [
        "The teacher sees the whole clip; the student only a masked view.",
        "Targets are averaged, normalized representations of the teacher's top K layers.",
        "Continuous contextualized targets replace k-means units and codebooks entirely."
    ],
    "self_check": [
        {"q": "Why average the teacher's top K layers instead of using only the last one?",
         "a": "Middle and lower layers carry information downstream ASR prefers, and averaging mixes coarse and fine detail into one robust target. The paper's ablation (Fig. 2) shows multi-layer targets beat K=1 in all three modalities — most strongly for speech and NLP — while matching the cost of predicting one layer."},
        {"q": "What goes wrong if teacher targets are not normalized?",
         "a": "Self-distillation can collapse: the model maps every input to the same constant representation, and the loss is trivially zero. data2vec's fix is parameter-free normalization before averaging — instance normalization over the current clip for speech (adjacent 20 ms frames are highly correlated), layer normalization for text and vision. High-norm layers can no longer dominate the target."},
        {"q": "Why must speech masking use long spans (~49% of frames) rather than random 15% of frames?",
         "a": "Consecutive 20 ms audio frames are highly redundant, so hiding random frames individually leaves too much context to make the task hard. wav2vec 2.0-style span masking (spans of 10 frames, ~49% masked) forces real interpolation. Shortening spans to 5 frames wrecks dev-other WER (22.1 vs 17.1), per the masking ablation."}
    ],
    "prerequisites_v2": [
        {"concept": "Self-supervised pre-training",
         "one_line": "Learn from unlabeled audio with a pretext task, then fine-tune on labels.",
         "learn": "self-supervised-learning"},
        {"concept": "Masked prediction",
         "one_line": "Hide part of the input and train the model to guess the hidden part.",
         "learn": "masked-prediction"},
        {"concept": "Transformers",
         "one_line": "A network where every frame attends to all other frames.",
         "learn": "transformer"},
        {"concept": "Normalization",
         "one_line": "Rescale features so no layer dominates — data2vec's anti-collapse trick.",
         "learn": "normalization"},
        {"concept": "Word error rate",
         "one_line": "The standard accuracy score for speech recognition.",
         "learn": "wer"}
    ]
}

if __name__ == "__main__":
    apply("data/papers/speech/data2vec-icml2022.json", FIELDS, tldr=TLDR, key_equations=KEY_EQS)