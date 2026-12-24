"""SPEC_V2 fields for effuse-interspeech2024.json."""
import sys
sys.path.insert(0, "tools")
from v2_apply import apply

TLDR = ("EFFUSE fuses features from several speech SSL models for better low-resource ASR, then trains one "
        "model plus tiny linear layers to imitate the others — fusion accuracy at one model's inference cost, "
        "+2M params instead of +317M.")

KEY_EQS = [
    {
        "latex": "f_i'(S) = \\sum_{k=1}^{k_i} w_i^{k} f_i^{k}(S)",
        "explanation": "Weighted-sum layer-wise feature: each SSL model's per-layer representations are combined with learned scalar weights (the SUPERB convention), collapsing depth into one feature per model.",
        "intuition": "One learned weight per layer squashes ~24 layers into a single feature vector.",
        "symbols": [
            {"symbol": "f_i'", "meaning": "The single feature vector for SSL model i"},
            {"symbol": "w_i^k", "meaning": "Learned scalar weight of layer k in model i"},
            {"symbol": "f_i^k(S)", "meaning": "Layer k's representation of waveform S"},
            {"symbol": "k_i", "meaning": "Number of Transformer layers in model i"}
        ]
    },
    {
        "latex": "\\text{Loss}_i = \\text{L1\\_Loss}\\big(\\mathbf{L}_i(f_1(S)),\\, f_i(S)\\big)",
        "explanation": "The prediction layers are trained to reproduce the deleted models' features with an L1 loss, applied jointly with the downstream ASR objective.",
        "intuition": "A tiny r×r matrix copies the deleted model's features, frame by frame.",
        "symbols": [
            {"symbol": "\\mathbf{L}_i", "meaning": "An r×r linear layer imitating model i (r = 100 in practice)"},
            {"symbol": "f_1(S)", "meaning": "Features of the kept prediction source"},
            {"symbol": "f_i(S)", "meaning": "True features of the model being imitated"},
            {"symbol": "\\text{L1\\_Loss}", "meaning": "Mean absolute error between prediction and truth"}
        ]
    }
]

FIELDS = {
    "one_liner": "Fuse several 300M speech models' features, then replace the extras with tiny linear layers — fusion-level accuracy at one model's cost.",
    "keywords": [
        {"term": "feature fusion", "meaning": "combine several SSL models' representations into one frontend", "foundation": "self-supervised-learning"},
        {"term": "weighted-sum feature", "meaning": "one learned weight per layer, summed into a single vector"},
        {"term": "prediction source", "meaning": "the one SSL model kept at inference; the others are imitated"},
        {"term": "R² probe", "meaning": "test of how well one model's features linearly predict another's"},
        {"term": "low-resource ASR", "meaning": "speech recognition trained on minutes of labeled data"},
        {"term": "ML-SUPERB", "meaning": "240-language benchmark with 10-minute and 1-hour training sets"},
        {"term": "real-time factor", "meaning": "inference time divided by audio length; lower is faster"}
    ],
    "time_to_read": {"quick": 4, "full": 15},
    "read_first": ["hubert-taslp2021", "wav2vec2-neurips2020"],
    "read_next": ["beats-icml2023"],
    "diagram": {
        "mermaid": ("flowchart TD\n"
                    "  A[\"Speech waveform\"] --> B[\"SSL model 1 (300M params)\"]\n"
                    "  A --> C[\"SSL model 2 (300M params)\"]\n"
                    "  B --> D[\"Weighted-sum, align, concatenate\"]\n"
                    "  C --> D\n"
                    "  D --> E[\"Project to 100 dims, run ASR\"]\n"
                    "  E --> F[\"Stage 2: add r×r layers imitating model 2\"]\n"
                    "  F --> G[\"Delete model 2 at inference\"]\n"),
        "caption": "Read top to bottom: two big models are fused into one ASR feature; then tiny linear layers learn to imitate model 2, so it can be deleted at inference."
    },
    "idea_in_5": ("Combining several speech models' features makes ASR much better on endangered languages. But "
                  "every extra model adds ~300M parameters — impossible for edge devices. EFFUSE trains the fusion, "
                  "then checks that one model's features can linearly predict the others' (R² around 0.6+). Tiny "
                  "r×r layers learn to imitate the deleted models. The result matches fusion accuracy with +2M "
                  "extra parameters instead of +317M."),
    "analogy": ("An expert panel of three reviewers gives richer judgments, but a budget cuts it to one reviewer "
                "plus two cheap templates trained on the panel's old reports. The break: the templates copy the "
                "missing opinions so closely that deleting two reviewers changes almost nothing."),
    "toy_example": ("## Predicting a deleted model\n\n"
                    "1. Two SSL models each give a weighted-sum feature of **100 dims** per frame (real design).\n"
                    "2. Probe on **5,000** Totonac utterances: regress WavLM's features from HuBERT's — "
                    "**R² = 0.71** (real paper number).\n"
                    "3. So train one linear map: a **100×100 matrix ≈ 10k parameters** (toy rounding of the r×r design).\n"
                    "4. **Loss (toy numbers):** the predictor is off by 0.2 per dimension on average; "
                    "L1 loss = 0.2.\n"
                    "5. At inference the big model is deleted: you keep one 300M SSL plus a 10k matrix "
                    "instead of two 300M models.\n\n"
                    "(100 dims, R² 0.71 and 5,000 utterances are real; the 0.2 gap, loss 0.2 and ~10k params are toy.)\n"),
    "walkthrough": [
        {"title": "Fuse the models",
         "what": "Weighted-sum features from each SSL model are aligned, concatenated, projected to 100 dims.",
         "why": "Different models capture different speech information."},
        {"title": "Probe predictability",
         "what": "Linear regressions show one SSL model's features predict the others' at R² ≈ 0.6.",
         "why": "Predictable features can be cheaply replaced."},
        {"title": "Train tiny predictors",
         "what": "r×r linear layers imitate the deleted models' features with L1 loss, trained with the ASR.",
         "why": "Fusion knowledge moves into the small layers."},
        {"title": "Delete and deploy",
         "what": "Extra SSL models are deleted; one 300M model plus tiny layers runs at inference.",
         "why": "Fusion accuracy at single-model cost."}
    ],
    "pseudocode": {
        "lang": "python",
        "code": ("def effuse_step(wav, ssls, asr, predictors, source):   # Stage 2; SSLs are 300M, r=100\n"
                 "    # Step 1 - fuse: weighted-sum each model's layers, concatenate, project to 100 dims\n"
                 "    feats = concat([weighted_sum(m, wav) for m in ssls])   # Stage 1 trains this first\n"
                 "    asr_loss = cross_entropy(asr(frontend(feats)), text)\n"
                 "    # Step 2 - predict: source features go through r×r layers for each deleted model\n"
                 "    src = weighted_sum(source, wav)\n"
                 "    pred = {i: predictors[i](src) for i in ssls if i != source}\n"
                 "    # Step 3 - L1 loss imitates the deleted models' features, jointly with ASR\n"
                 "    feat_loss = sum(l1(pred[i], weighted_sum(i, wav)) for i in pred)\n"
                 "    # Step 4 - keep source + predictors; every other 300M SSL is deleted\n"
                 "    return asr_loss + feat_loss"),
        "caption": "Each '# Step N' comment matches step N above."
    },
    "results_table": {
        "caption": "Low-resource ASR on Yoloxital Mixtec (YM) and Totonac; WER and CER in %, lower is better.",
        "columns": ["Model", "YM WER", "YM CER", "Totonac WER", "Totonac CER"],
        "rows": [
            ["HuBERT (H)", "21.8", "10.5", "55.0", "23.2"],
            ["WavLM (WL)", "21.0", "10.4", "52.3", "21.7"],
            ["H+WL+WV fusion", "20.3", "9.6", "45.2", "14.5"],
            ["WL→H+WV (EFFUSE)", "20.2", "9.6", "46.9", "14.7"],
            ["M+X fusion", "24.1", "10.7", "43.8", "14.0"],
            ["M→X (EFFUSE)", "21.8", "9.8", "46.2", "15.4"]
        ],
        "source": "Table 2"
    },
    "metrics": [
        {"name": "CER", "meaning": "character error rate: wrong characters over reference characters",
         "better": "lower",
         "context": "Headline: Totonac CER 14.5 (fusion) vs 23.2 for HuBERT; EFFUSE lands within 0.7 of fusion."},
        {"name": "SUPERB score", "meaning": "ML-SUPERB aggregate over ASR, LID and few-shot tracks",
         "better": "higher",
         "context": "M→X scores 1152.3 on the 10-minute set, beating the M+X fusion's 1095.2."},
        {"name": "Δ params", "meaning": "parameters added over a single-SSL baseline",
         "better": "lower",
         "context": "M→X adds +2M vs the fusion's +317M, at equal accuracy — the paper's punchline."}
    ],
    "results_takeaways": [
        {"claim": "Prediction nearly matches fusion on endangered languages.",
         "evidence": "WL→H+WV gets Totonac CER 14.7 vs 14.5 for the H+WL+WV fusion, with one 300M frontend.",
         "source": "Table 2"},
        {"claim": "On ML-SUPERB 10-minute, prediction beats even the fusion.",
         "evidence": "M→X scores 1152.3 SUPERB vs 1095.2 for M+X and 1051.7 for MMS alone.",
         "source": "Table 3"},
        {"claim": "The savings are the punchline: +2M instead of +317M.",
         "evidence": "M→X adds 2M parameters over the MMS baseline while gaining +100.6 SUPERB points; RTF drops ~16% vs fusion.",
         "source": "Table 4"}
    ],
    "remember": [
        "SSL features linearly predict each other's features (R² ~0.6) — MFCCs do not.",
        "Tiny r×r layers imitate deleted SSL models with an L1 loss.",
        "Fusion accuracy, single-model cost: +2M params instead of +317M."
    ],
    "self_check": [
        {"q": "Why can one SSL model stand in for the others?",
         "a": "Because their weighted-sum features are largely linearly recoverable from each other: the paper's R² probe on 5,000 Totonac utterances gives R² ≥ ~0.6 between SSL models (HuBERT→WavLM 0.71, WavLM→HuBERT 0.70). MFCCs, by contrast, predict SSL features at only R² ≤ 0.08 — handcrafted features carry little of what the models share. That asymmetry licenses replacing 300M-parameter models with r×r matrices."},
        {"q": "Why is the fusion transform concatenation followed by a projection, rather than summing features?",
         "a": "Concatenation keeps each model's representation separable, so the projection L (to 100 dims here) can learn which parts of which model matter for ASR. Summing would irreversibly mix them and lose the diversity that makes fusion better than any single model in the first place."},
        {"q": "What does EFFUSE save at inference, and what does it still cost?",
         "a": "At inference you delete the non-source SSL models: M→X adds just +2M parameters over the MMS baseline vs +317M for the M+X fusion, and Totonac RTF drops ~16% relative. The cost moves to training: Stage 1 must train the full fusion with every 300M SSL loaded, and Stage 2 continues training with the predictors before they can be deleted."}
    ],
    "prerequisites_v2": [
        {"concept": "Self-supervised speech models",
         "one_line": "Models like HuBERT and wav2vec 2.0 pre-trained on unlabeled audio.",
         "learn": "self-supervised-learning"},
        {"concept": "Embeddings",
         "one_line": "One vector per frame summarizing what the sound contains.",
         "learn": "embeddings"},
        {"concept": "Transformers",
         "one_line": "The backbone inside every SSL model being fused.",
         "learn": "transformer"},
        {"concept": "Fine-tuning",
         "one_line": "Training a pre-trained model on the target ASR task.",
         "learn": "fine-tuning"},
        {"concept": "Character error rate",
         "one_line": "The standard error score for ASR, especially tonal languages.",
         "learn": "wer"}
    ]
}

if __name__ == "__main__":
    apply("data/papers/speech/effuse-interspeech2024.json", FIELDS, tldr=TLDR, key_equations=KEY_EQS)