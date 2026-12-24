"""SPEC_V2 fields for beats-icml2023.json (BEATs: Audio Pre-Training with Acoustic Tokenizers)."""
import sys
sys.path.insert(0, "tools")
from v2_apply import apply

TLDR = ("BEATs teaches audio models with discrete labels instead of reconstruction: a tokenizer "
        "and a ViT take turns improving each other, and a 90M-parameter model tops six benchmarks "
        "(48.6 mAP AudioSet-2M, 98.1% ESC-50) with no external data.")

KEY_EQS = [
    {
        "latex": "\\hat{z}_{t}=\\arg\\min_{i}\\|\\ell_{2}(\\mathbf{v}_{i})-\\ell_{2}(\\mathbf{e}_{t})\\|_{2}^{2}",
        "explanation": "Self-distilled tokenizer quantization: a 12-layer Transformer encoder's output e_t is matched to the nearest l2-normalized codebook embedding. Normalization improves codebook utilization; straight-through gradients make this discrete step trainable.",
        "intuition": "Each sound patch becomes the closest word in a list of 1024 learned words.",
        "symbols": [
            {"symbol": "\\hat{z}_{t}", "meaning": "The label chosen for patch t: one of 1024 codebook entries"},
            {"symbol": "\\mathbf{e}_{t}", "meaning": "Tokenizer's vector for patch t, before quantization"},
            {"symbol": "\\mathbf{v}_{i}", "meaning": "Codebook entry i; 1024 entries of 256 dimensions"},
            {"symbol": "\\ell_{2}(\\cdot)", "meaning": "l2 normalization: rescale a vector to length 1 before comparing"}
        ]
    },
    {
        "latex": "\\mathcal{L}_{\\text{MAM}}=-\\sum_{t\\in\\mathcal{M}}\\log p(\\hat{z}_{t}|\\mathbf{X}^{U})",
        "explanation": "Masked Audio Modeling: cross-entropy predicting the tokenizer's discrete labels at the 75% masked positions from the unmasked patch sequence X^U — the audio analogue of HuBERT/BEiT label prediction.",
        "intuition": "Score all 1024 labels for each hidden patch; reward ranking the true one first.",
        "symbols": [
            {"symbol": "\\mathcal{M}", "meaning": "The masked positions: 75% of all patches"},
            {"symbol": "\\hat{z}_{t}", "meaning": "True label of hidden patch t, from the tokenizer"},
            {"symbol": "\\mathbf{X}^{U}", "meaning": "The visible (unmasked) patches the ViT actually reads"},
            {"symbol": "p(\\cdot)", "meaning": "Softmax probability over the 1024 codebook labels"}
        ]
    }
]

FIELDS = {
    "one_liner": "Turn audio into invented words, hide most of the sound, and make the model guess the words: a 90M ViT tops six audio benchmarks.",
    "keywords": [
        {"term": "acoustic tokenizer", "meaning": "gives every patch of sound a discrete label from a codebook", "foundation": "vector-quantization"},
        {"term": "discrete labels", "meaning": "targets the model predicts instead of raw spectrogram values", "foundation": "self-supervised-learning"},
        {"term": "masking", "meaning": "hiding 75% of patches so the model must guess them", "foundation": "masked-prediction"},
        {"term": "spectrogram", "meaning": "picture of sound: energy across frequencies over time", "foundation": "spectrogram"},
        {"term": "knowledge distillation", "meaning": "training a small model to copy a bigger teacher's outputs"},
        {"term": "iterative bootstrapping", "meaning": "tokenizer and model take turns improving each other's quality"},
        {"term": "ViT", "meaning": "Transformer that reads spectrogram patches like words", "foundation": "transformer"},
        {"term": "mAP", "meaning": "average precision over all 527 audio classes; higher is better"}
    ],
    "time_to_read": {"quick": 5, "full": 25},
    "read_first": ["wav2vec2-neurips2020", "hubert-taslp2021"],
    "read_next": ["data2vec-icml2022"],
    "diagram": {
        "mermaid": ("flowchart TD\n"
                    "  A[\"10-second audio clip\"] --> B[\"Spectrogram cut into 16x16 patches\"]\n"
                    "  B --> C[\"Mask 75% of the patches\"]\n"
                    "  B --> D[\"Acoustic tokenizer labels each patch\"]\n"
                    "  D --> E[\"Label: one of 1024 codebook words\"]\n"
                    "  C --> F[\"90M ViT reads the visible patches\"]\n"
                    "  F --> G[\"Guess the hidden labels\"]\n"
                    "  E -.->|\"answer key\"| G\n"
                    "  G --> H[\"Model becomes teacher of the next tokenizer\"]\n"
                    "  H -.->|\"repeat\"| D"),
        "caption": "Read top to bottom: audio becomes patches, most are hidden, and the model guesses the tokenizer's labels. Then the model teaches the tokenizer better labels, and the loop repeats."
    },
    "idea_in_5": ("Most audio models learned by rebuilding spectrograms, which forces them to memorize noise "
                  "instead of meaning. BEATs changes the target: invented discrete labels from a tokenizer. "
                  "A ViT hides 75% of the sound and practices guessing those labels. Then the model teaches the "
                  "tokenizer better labels, and they take turns improving. A 90M model beats bigger ones on six "
                  "audio benchmarks."),
    "analogy": ("Like a child learning words by playing guess-the-word: first someone hands her a made-up word "
                "list, she guesses, and later she helps improve the list itself. The break: the model's word list "
                "is invented, and it polishes both sides on its own."),
    "toy_example": ("## Guessing hidden sounds\n\n"
                    "1. Cut a 10-second clip into **patches** of the spectrogram — say **625** of them (toy numbers).\n"
                    "2. The tokenizer gives each patch a label: one of **1024** codebook words (real paper number).\n"
                    "3. Hide **75%** of the patches (real paper number); the ViT sees only the other 25%.\n"
                    "4. For each hidden patch, score all 1024 labels. **Score (toy numbers):** the true label gets 5, "
                    "every other gets 0. Its probability is $e^{5}/(e^{5}+1023) \\approx 0.35$, so the loss is "
                    "$-\\log 0.35 \\approx 1.05$.\n"
                    "5. Guessing well means the model learned *what kind of sound* a patch is, not its exact values.\n\n"
                    "(625 patches, the scores 5/0 and the loss 1.05 are toy; 1024 labels and 75% masking are real.)\n"),
    "walkthrough": [
        {"title": "Label the sound",
         "what": "A tokenizer maps each spectrogram patch to one of 1024 codebook words.",
         "why": "Discrete targets force meaning, unlike rebuilding spectrograms."},
        {"title": "Hide and guess",
         "what": "75% of patches are hidden; a 90M ViT guesses each hidden label from the rest.",
         "why": "Guessing from context teaches semantics, not noise."},
        {"title": "Distill better labels",
         "what": "The trained model becomes the teacher that improves the tokenizer.",
         "why": "Better labels raise the next round's ceiling."},
        {"title": "Repeat, then fine-tune",
         "what": "Three iterations suffice; then fine-tune on each task's own labels.",
         "why": "Gains flatten fast; fine-tuning adapts to tasks."}
    ],
    "pseudocode": {
        "lang": "python",
        "code": ("def beats_iteration(wav, teacher):        # one pass of the loop; 3 iterations suffice\n"
                 "    # Step 1 - tokenizer labels every patch: nearest of 1024 entries (256-dim)\n"
                 "    patches = spectrogram(wav, mel=128).split(16, 16)\n"
                 "    labels = tokenizer(patches) if teacher else random_projection(patches)\n"
                 "    # Step 2 - hide 75% of patches; 90M ViT (12 layers, 768 dim, 8 heads) reads the rest\n"
                 "    visible = random_mask(patches, ratio=0.75)\n"
                 "    h = vit(visible)\n"
                 "    # Step 3 - predict each hidden patch's label; cross-entropy over 1024 choices\n"
                 "    pred = label_predictor(h, positions=hidden(visible))\n"
                 "    loss = cross_entropy(pred, labels[hidden(visible)])\n"
                 "    # Step 4 - the trained model becomes the teacher for the next tokenizer\n"
                 "    teacher = fine_tune(vit, task_labels)   # iter3+ uses supervised logits\n"
                 "    return loss"),
        "caption": "Each '# Step N' comment matches step N above."
    },
    "results_table": {
        "caption": "Fine-tuned audio/speech classification. AS-2M/AS-20K use mAP; ESC-50/KS/ER use accuracy (higher is better).",
        "columns": ["Model", "AS-2M (mAP)", "ESC-50 (%)", "KS2 (%)", "ER (%)"],
        "rows": [
            ["Audio-MAE Large (304M)", "47.4", "—", "—", "—"],
            ["BEATs iter1 (90M)", "47.9", "94.0", "98.3", "65.9"],
            ["BEATs iter2 (90M)", "48.1", "95.1", "98.3", "66.1"],
            ["BEATs iter3 (90M)", "48.0", "95.6", "98.3", "64.5"],
            ["BEATs iter3+ (90M)", "48.6", "98.1", "98.1", "65.0"]
        ],
        "source": "Table 1"
    },
    "metrics": [
        {"name": "mAP", "meaning": "average precision over 527 audio classes (AudioSet-2M/20K)", "better": "higher",
         "context": "The headline audio-tagging score; BEATs reaches 48.6 single-model, 50.6 ensembled."},
        {"name": "accuracy", "meaning": "share of clips classified correctly", "better": "higher",
         "context": "Used on ESC-50 environmental sounds, KS1/KS2 keyword spotting, and IEMOCAP emotion."}
    ],
    "results_takeaways": [
        {"claim": "Discrete labels beat reconstruction: the first iteration already tops prior work.",
         "evidence": "BEATs_iter1, with a frozen random tokenizer and no distillation, outperforms previous models on five of six tasks.",
         "source": "Table 1, Section 4.2"},
        {"claim": "Each distillation round lifts both labels and scores.",
         "evidence": "AS-2M mAP rises 47.9 to 48.6 across iterations, and ESC-50 accuracy from 94.0% to 98.1%.",
         "source": "Table 1"},
        {"claim": "Smaller than its rivals, and better everywhere.",
         "evidence": "90M parameters beat Audio-MAE Large's 304M on AS-2M (48.6 vs 47.4) and AS-20K (38.9 vs 37.6), with no external data.",
         "source": "Table 1"}
    ],
    "remember": [
        "Hide 75% of patches, then guess each hidden patch's discrete label.",
        "Labels come from a tokenizer the model itself keeps improving.",
        "Semantic discrete labels beat reconstructing spectrograms for audio understanding."
    ],
    "self_check": [
        {"q": "Why is predicting discrete labels better than reconstructing the spectrogram?",
         "a": "Reconstruction makes the model copy low-level details — exact frequencies, noise, reverberation — that carry no meaning. Discrete labels force abstraction: two dog barks in different rooms can get the same label, so the model learns 'dog', not the waveform. The t-SNE analysis (Figure 4) shows reconstructed targets scatter with noise while BEATs labels cluster by semantic class."},
        {"q": "Iteration 1 has no teacher. Where do its labels come from?",
         "a": "A frozen random tokenizer: a random linear projection plus random codebook vectors, and each patch takes the index of the nearest vector. Nothing is learned — yet this crude labeler already beats reconstruction-based models on five of six tasks, showing the label-prediction objective itself carries most of the gain."},
        {"q": "What makes the self-distilled tokenizer's labels 'semantic'?",
         "a": "The tokenizer is trained so a small estimator can rebuild the teacher model's last-layer outputs from the quantized labels alone. Only information the teacher cares about survives that compression, so labels keep semantics and drop acoustics. That is why a supervised fine-tuned teacher (BEATs_iter3+) helps most."}
    ],
    "prerequisites_v2": [
        {"concept": "Self-supervised pre-training",
         "one_line": "Learn from unlabeled audio with a pretext task, then fine-tune on labels.",
         "learn": "self-supervised-learning"},
        {"concept": "Vector quantization",
         "one_line": "Snap each patch to the nearest entry of a learned codebook.",
         "learn": "vector-quantization"},
        {"concept": "Masked prediction",
         "one_line": "Hide part of the input and train the model to guess the hidden part.",
         "learn": "masked-prediction"},
        {"concept": "Transformers",
         "one_line": "A network that lets every patch attend to all other patches.",
         "learn": "transformer"},
        {"concept": "Spectrograms",
         "one_line": "Turn audio into a frequency-vs-time picture the model reads as patches.",
         "learn": "spectrogram"}
    ]
}

if __name__ == "__main__":
    apply("data/papers/speech/beats-icml2023.json", FIELDS, tldr=TLDR, key_equations=KEY_EQS)