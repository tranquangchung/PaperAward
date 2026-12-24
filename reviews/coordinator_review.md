# Coordinator review (read wav2vec2-neurips2020, dpo-neurips2023, home page) — 2026-12-23

Verdict: accurate but not understandable. Pages read like a compressed copy of the paper, not a lesson.

1. Wall of text: wav2vec 2.0 page is ~4,300 words, zero figures (method 974 words, experiments 884). Missing the one diagram that explains everything (audio -> CNN -> mask -> Transformer -> pick the right hidden unit).
2. Lists hyperparameters instead of explaining ideas (strides, kernel widths, LayerDrop, annealing factor). Never answers WHY: why predict masked parts, what the model learns, why quantize only the targets (called "the most important choice" but not explained), what breaks otherwise.
3. TL;DR is unreadable for newcomers (CNN, contrastive, quantized latent, distractors, Gumbel-softmax, product quantization, CTC, WER in 2 sentences). Needs a plain-language one-liner first, e.g. "teach a machine to hear from 53k hours of unlabeled audio; then 10 minutes of labeled speech is enough to transcribe almost as well as fully supervised systems".
4. No running example with concrete numbers (1 s audio = 16,000 samples -> 49 frames -> ~49% masked -> choose the right answer among 101 candidates).
5. Equations are explained for experts ("cancels the intractable partition function Z(x)"). Explain every symbol, same color for the same symbol in text/figure/equation, plus a one-sentence intuition.
6. Discussion questions are reviewer-level. Add "check your understanding" questions with answers for learners.
7. Order: glossary is at the bottom (should be inline tooltips at first use); prerequisites only name concepts (explain in one line + link); reading guide (300 words) is longer than the intro.
8. Home page: 51 equal cards with 8-10 tags each, no "start here". Add learning paths (NLP: Transformer -> BERT -> GPT-3 -> InstructGPT -> DPO; Speech: CTC -> LAS -> wav2vec 2.0 -> HuBERT -> Whisper) and "read these first" per paper.
Keep: verified numbers, award sources, and the expert detail (move it into a collapsed "Deep dive" layer).
Proposed structure: (1) 5-minute understanding: one-picture diagram, idea in 5 plain sentences, toy walk-through with numbers. (2) Lab-presentation level: step-by-step with inputs/outputs/shapes, why each design choice, equations term by term, "what to remember", self-check quiz with answers. (3) Deep dive (collapsed): hyperparameters, full results, limitations, debates. Plus "Further reading" links to the best public explainers.
