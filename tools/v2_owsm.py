"""OWSM v4 (Interspeech 2025) -> SPEC_V2 fields."""
from v2_apply import apply

TLDR = ("OWSM v4 shows curated web data beats raw volume: a three-step cleaning pipeline cuts YODAS's "
        "370k hours to 166k across 75 languages, and the fully-open E-Branchformer/CTC models match "
        "Whisper-large-v3's average English WER at 3.4x the speed.")

KEY_EQS = [
    {
        "latex": "\\text{keep utterance } u \\iff \\ell_{\\text{meta}}(u) = \\ell_{\\text{fastText}}(u) = \\ell_{\\text{ECAPA}}(u)",
        "explanation": "The LID filtering rule, written out from Section 2.1.2: an utterance survives only if its original metadata language label matches both the fastText text-based prediction and the ECAPA-TDNN speech-based prediction. This formalization is from the paper's prose, not a displayed equation. It reduces 345k hours to 284k hours across 75 languages.",
        "intuition": "Three language votes — metadata, text, audio — must all agree, or the utterance is dropped.",
        "symbols": [
            {"symbol": "u", "meaning": "One segmented utterance from YODAS"},
            {"symbol": "\\ell_{\\text{meta}}", "meaning": "Original metadata language label"},
            {"symbol": "\\ell_{\\text{fastText}}", "meaning": "Language predicted from the transcript text"},
            {"symbol": "\\ell_{\\text{ECAPA}}", "meaning": "Language predicted from audio (ECAPA-TDNN)"},
        ],
    },
    {
        "latex": "\\theta_{\\text{CTC}} \\in \\{0.00, 0.10, 0.15, 0.20, 0.30\\}",
        "explanation": "The swept CTC-score quantile threshold. Short-utterance CTC confidence scores are ranked within each language; with threshold θ_CTC, any long-form recording containing a short utterance in the lowest θ_CTC fraction is discarded entirely. θ_CTC = 0.00 means no filtering and causes decoding collapse (WER > 100%); the authors select θ_CTC = 0.10, retaining 166k hours in 75 languages.",
        "intuition": "Throw out whole recordings touching low-confidence segments; θ=0 collapses decoding (WER > 100%).",
        "symbols": [
            {"symbol": "\\theta_{\\text{CTC}}", "meaning": "Lowest-confidence fraction discarded per language (0.10 chosen)"},
            {"symbol": "\\theta_{\\text{CTC}} = 0", "meaning": "No filtering — token-loop collapse, Common Voice WER > 100%"},
            {"symbol": "166k h", "meaning": "Dataset kept after filtering at θ = 0.10"},
        ],
    },
]

FIELDS = {
    "one_liner": "OWSM v4 cleans 370k hours of web audio to 166k, and fully-open models match Whisper-large-v3 on English ASR — at 3.4× speed.",
    "keywords": [
        {"term": "YODAS", "meaning": "370k hours of web-crawled speech, 149 languages, Creative Commons"},
        {"term": "cleaning pipeline", "meaning": "re-segment, vote languages, filter by CTC confidence: 370k→166k hours", "foundation": "ctc"},
        {"term": "LID filtering", "meaning": "keep utterance only when metadata, text, and audio labels agree"},
        {"term": "CTC score quantile", "meaning": "discard long recordings holding lowest-confidence utterances (bottom 10%)"},
        {"term": "E-Branchformer", "meaning": "branch-merging speech encoder behind v3.1 and v4 AED models"},
        {"term": "OWSM-CTC", "meaning": "non-autoregressive encoder-only CTC model: fast, few hallucinations"},
        {"term": "long-form ASR", "meaning": "transcribing unsegmented hour-long web presentations"},
        {"term": "fully open", "meaning": "weights, data, training code, and logs all released"},
    ],
    "time_to_read": {"quick": 5, "full": 15},
    "read_first": ["whisper-icml2023"],
    "read_next": [],
    "diagram": {
        "mermaid": ("flowchart TD\n"
                    "    A[\"YODAS web audio: 370k hours, 149 languages\"] --> B[\"Step 1: CTC re-segmentation -> 345k hours, 83 languages\"]\n"
                    "    B --> C[\"Step 2: LID vote (metadata = text = audio) -> 284k hours\"]\n"
                    "    C --> D[\"Step 3: drop lowest-confidence 10% -> 166k hours, 75 languages\"]\n"
                    "    D --> E[\"Cleaned YODAS + prior OWSM data (320k hours)\"]\n"
                    "    E --> F[\"OWSM v4: AED base/small/medium + CTC 1.0B\"]\n"
                    "    F --> G[\"FLEURS, MLS, Open ASR Leaderboard: matches Whisper-large-v3\"]"),
        "caption": "Read top to bottom: three cleaning steps cut YODAS by more than half; the survivors train fully-open models that rival Whisper.",
    },
    "idea_in_5": ("OWSM v1–v3 lagged Whisper badly on low-resource languages. "
                  "The tempting fix — dump more web audio in — fails: YODAS's 370k hours carry wrong language labels and misaligned text. "
                  "A three-step cleaning pipeline cuts it to 166k hours across 75 languages. "
                  "Retrained E-Branchformer models then beat every prior OWSM version and match Whisper-large-v3's average English WER. "
                  "The weights, cleaned data, code, and logs are all released."),
    "analogy": ("Raw web audio is like a used-book lot: most are readable, some are water-damaged, and some aren't even in the claimed language. "
                "OWSM v4 sorts the lot with three cheap inspectors before shelving. "
                "The break: the sorting — not the lot size — is what makes the shelf useful."),
    "toy_example": ("## The cleaning funnel (real numbers)\n\n"
                    "1. Start with YODAS: **370k hours**, 149 languages crawled from YouTube.\n"
                    "2. **Step 1 — re-segment:** a pretrained CTC model realigns audio and text; recordings are cut into utterances of at most 30 s → **345k hours**, 83 languages.\n"
                    "3. **Step 2 — LID vote:** keep an utterance only if its metadata label, a fastText text guess, and an ECAPA-TDNN audio guess all agree → **284k hours**.\n"
                    "4. **Step 3 — confidence filter:** drop any long recording containing a short utterance in the lowest 10% of CTC scores → **166k hours**, 75 languages.\n"
                    "5. Skipping step 3 (θ = 0) collapses decoding: Common Voice WER exceeds 100% in token-loop repetition.\n\n"
                    "(370k/345k/284k/166k hours, 30 s cap, θ = 0.10 are real; the framing is the toy part.)"),
    "walkthrough": [
        {"title": "Re-segment with CTC", "what": "A pretrained CTC model realigns audio to text; long recordings cut at 30 s.", "why": "Raw YouTube audio and captions don't line up."},
        {"title": "Vote on languages", "what": "Drop utterances unless metadata, fastText, and ECAPA-TDNN language predictions all agree.", "why": "Crawled labels are often wrong."},
        {"title": "Filter by CTC confidence", "what": "Discard any long recording containing utterances in the lowest 10% of CTC scores.", "why": "Misaligned segments poison decoding (WER > 100% otherwise)."},
        {"title": "Train fully-open v4", "what": "E-Branchformer AEDs (0.10–1.02B) and a 1.01B CTC model on 290k hours.", "why": "Curated data beats raw volume."},
        {"title": "Release everything", "what": "Weights, cleaned YODAS, training code, and logs all public via ESPnet.", "why": "Academic scale can rival industry, transparently."},
    ],
    "pseudocode": ("def clean_yodas(records, owsm_ctc, fasttext, ecapa, theta=0.10):\n"
                   "    # Step 1 - re-segment: pretrained CTC realigns audio/text; cut utterances at 30 s max\n"
                   "    segs = realign_cut(records, model=owsm_ctc, max_dur=30)          # 370k -> 345k hours\n"
                   "    # Step 2 - LID vote: keep only where metadata, text, and audio labels agree\n"
                   "    segs = [s for s in segs if s.meta_lang == fasttext(s.text) == ecapa(s.wav)]   # 345k -> 284k h\n"
                   "    # Step 3 - CTC confidence: drop long recordings holding a short utterance in the lowest theta quantile\n"
                   "    scores = rank_ctc_scores(segs)                                   # ranked within each language\n"
                   "    keep = {s.id for s in segs if scores[s.id] >= quantile(scores, s.lang, theta)}\n"
                   "    segs = [s for s in segs if s.id in keep]                         # 284k -> 166k h, 75 langs\n"
                   "    # Step 4 - train: E-Branchformer AED (0.10/0.37/1.02B) + CTC (1.01B) on 290k h ASR data\n"
                   "    model = train_ebranchformer(segs + owsm_prior_data)\n"
                   "    # Step 5 - release: weights, cleaned data, training code, and logs all public (ESPnet)\n"
                   "    return model"),
    "results_table": {
        "caption": "Average WER (%) on the Hugging Face Open ASR Leaderboard (RTFx = inverse real-time factor, H100): OWSM-CTC v4 beats its predecessors and Whisper-medium-en, nearly matching Whisper-large-v3 at 3.4× the speed.",
        "columns": ["Model", "Arch.", "Size", "Ave. WER", "RTFx"],
        "rows": [
            ["Whisper-medium-en", "AED", "0.8B", "8.06", "289.64"],
            ["Whisper-large-v3", "AED", "1.6B", "7.47", "235.61"],
            ["OWSM-CTC v3.1", "CTC", "1.0B", "8.12", "853.44"],
            ["OWSM-CTC v3.2", "CTC", "1.0B", "8.24", "841.12"],
            ["OWSM-CTC v4", "CTC", "1.0B", "7.44", "791.18"],
        ],
        "source": "Table 7",
    },
    "metrics": [
        {"name": "Ave. WER", "meaning": "average word error rate across Open ASR Leaderboard datasets", "better": "lower", "context": "OWSM-CTC v4 7.44 vs v3.1 8.12 and Whisper-large-v3 7.47 (Table 7)"},
        {"name": "RTFx", "meaning": "inverse real-time factor: audio hours decoded per GPU hour", "better": "higher", "context": "OWSM-CTC v4 791 vs Whisper-large-v3 236 on H100 (Table 7)"},
        {"name": "LID accuracy", "meaning": "language identification accuracy on FLEURS", "better": "higher", "context": "OWSM v4 medium 95.6% vs v3.1 medium 75.6% (Table 5)"},
    ],
    "results_takeaways": [
        {"claim": "Cleaning beats volume: 166k curated hours beat 284k unfiltered ones.", "evidence": "At θ=0 decoding collapses (WER > 100% in 9 of 10 Common Voice languages); θ=0.10 stabilizes training (LF eng WER 4.3).", "source": "Table 2"},
        {"claim": "Fully-open v4 matches Whisper-large-v3 on English ASR at 3.4× speed.", "evidence": "Ave. WER 7.44 vs 7.47; RTFx 791 vs 236 on an H100.", "source": "Table 7"},
        {"claim": "Language identification leaps: v4 medium hits 95.6% on FLEURS.", "evidence": "v3.1 medium scored 75.6% and v3.1 small 67.1%; Whisper-large-v3 scores 58.9%.", "source": "Table 5"},
    ],
    "remember": [
        "YODAS 370k hours become 166k after three cheap, fully public cleaning steps.",
        "Unfiltered web data collapses decoding — WER above 100% from token loops.",
        "Fully-open OWSM v4 rivals Whisper-large-v3 English WER at 3.4× speed.",
    ],
    "self_check": [
        {"q": "Why not just train on all 370k YODAS hours?", "a": "Wrong language labels and misaligned text degrade the model; with no filtering, WER exceeds 100% from repetition loops."},
        {"q": "What are the three cleaning steps?", "a": "CTC re-segmentation, language-vote LID filtering, and CTC-confidence quantile filtering (θ = 0.10)."},
        {"q": "Why is OWSM-CTC fast at inference?", "a": "Non-autoregressive CTC: one encoder pass, no token-by-token decoding — RTFx 791 vs Whisper's 236."},
    ],
    "prerequisites_v2": [
        {"concept": "CTC", "one_line": "align frame-level labels to text without segmentations", "learn": "ctc"},
        {"concept": "Encoder-decoder", "one_line": "AED models transcribe via attention decoding", "learn": "encoder-decoder"},
        {"concept": "Language identification", "one_line": "classify the spoken language from audio or text", "learn": "classification-metrics"},
        {"concept": "WER", "one_line": "word errors per 100 words — the ASR scoreboard", "learn": "wer"},
    ],
}

if __name__ == "__main__":
    apply("data/papers/speech/owsm-v4-interspeech2025.json", FIELDS, tldr=TLDR, key_equations=KEY_EQS)