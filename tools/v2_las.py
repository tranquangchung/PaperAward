"""Listen, Attend and Spell (ICASSP 2016) -> SPEC_V2 fields."""
from v2_apply import apply

TLDR = ("LAS reads raw filterbanks and spells characters with no alignment: listen (pyramidal BLSTM), "
        "attend (content-based attention), spell (one character per step). 10.3% WER on Google "
        "voice search with LM rescoring — fully end-to-end.")

KEY_EQS = [
    {
        "latex": "P(\\mathbf{y}|\\mathbf{x}) = \\prod_{i} P(y_i | \\mathbf{x}, y_{<i})",
        "explanation": "The chain-rule factorization of the character sequence probability. $\\mathbf{x}$ is the input filter bank feature sequence; $\\mathbf{y}$ is the output character sequence; each character $y_i$ is conditioned on the input and on ALL previously emitted characters $y_{<i}$. This is what distinguishes attention-based decoding from CTC, which assumes conditional independence between output labels.",
        "intuition": "Every character depends on the audio and on all earlier characters — no independence assumption like CTC's.",
        "symbols": [
            {"symbol": "\\mathbf{x}", "meaning": "Input filterbank feature sequence"},
            {"symbol": "\\mathbf{y}", "meaning": "Output character sequence"},
            {"symbol": "y_{<i}", "meaning": "All characters emitted before step i"},
            {"symbol": "P(y_i | \\mathbf{x}, y_{<i})", "meaning": "Next-character distribution from audio + history"},
        ],
    },
    {
        "latex": "\\alpha_{i,u} = \\frac{\\exp(e_{i,u})}{\\sum_{u} \\exp(e_{i,u})}, \\qquad c_i = \\sum_u \\alpha_{i,u} h_u",
        "explanation": "Softmax turns the energies into an attention distribution $\\alpha_{i,u}$ over encoder time steps (weights sum to 1), and the context vector $c_i$ is the weighted blend of encoder features. $c_i$ is injected into the decoder to produce the next character distribution.",
        "intuition": "Scores become weights summing to one; the context is a weighted blend of the encoder frames relevant to this character.",
        "symbols": [
            {"symbol": "e_{i,u}", "meaning": "Relevance of encoder frame u to step i"},
            {"symbol": "s_i", "meaning": "Decoder (speller) LSTM state"},
            {"symbol": "h_u", "meaning": "Encoder feature at time u"},
            {"symbol": "\\alpha_{i,u}", "meaning": "Attention weights (sum to 1)"},
            {"symbol": "c_i", "meaning": "Context vector fed to the decoder"},
        ],
    },
]

FIELDS = {
    "one_liner": "End-to-end ASR with no alignment: an RNN listens, attention picks relevant frames, another RNN spells the transcript character by character.",
    "keywords": [
        {"term": "encoder-decoder", "meaning": "one network reads audio, another writes text", "foundation": "encoder-decoder"},
        {"term": "attention", "meaning": "soft lookup linking each output character to audio frames", "foundation": "attention"},
        {"term": "pyramid BLSTM", "meaning": "stacked bidirectional LSTMs halving time resolution each layer"},
        {"term": "character-based output", "meaning": "spell transcripts as characters, no lexicon needed", "foundation": "tokenization"},
        {"term": "scheduled sampling", "meaning": "feed sampled (not ground-truth) past characters during training", "foundation": "rnn-lstm"},
        {"term": "LM rescoring", "meaning": "rerank beam hypotheses with an external n-gram model"},
        {"term": "beam search", "meaning": "keep the top-32 hypothesis spellings while decoding", "foundation": "decoding"},
    ],
    "time_to_read": {"quick": 4, "full": 12},
    "read_first": [],
    "read_next": ["conformer-interspeech2020", "whisper-icml2023"],
    "diagram": {
        "mermaid": ("flowchart TD\n"
                    "    A[\"Filterbank spectra (10 ms)\"] --> B[\"Pyramid BLSTM encoder: 3x512, time /8\"]\n"
                    "    B --> C[\"Encoder features h\"]\n"
                    "    C --> E[\"Attention scores over h\"]\n"
                    "    E --> F[\"Context vector c_i\"]\n"
                    "    F --> D[\"Speller: 2-layer LSTM\"]\n"
                    "    D --> E\n"
                    "    D --> G[\"Next character\"]\n"
                    "    G --> H[\"Beam search + LM rescoring -> transcript\"]"),
        "caption": "Read top to bottom: audio is compressed once, then the speller loops — attend, emit a character, attend again.",
    },
    "idea_in_5": ("Old recognizers align audio to labels with HMMs and a pronunciation lexicon. "
                  "LAS deletes all of that machinery: one network listens, another spells. "
                  "The Listener compresses filterbanks with pyramidal BLSTMs; the Speller emits characters one at a time. "
                  "At each step, attention blends the encoder frames relevant to that character — an alignment the model learns itself. "
                  "No independence assumptions, no monotonicity constraints, no lexicon."),
    "analogy": ("Like a translator who can't see the page: they listen to the speaker, glancing at the most relevant "
                "sentence before writing each word. "
                "The break: that glance is content-based attention — learned from examples alone, no alignment table."),
    "toy_example": ("## Spelling 'hi' from audio\n\n"
                    "1. The audio becomes filterbank frames every 10 ms — say 400 frames for 4 seconds (toy value).\n"
                    "2. The pyramid BLSTM compresses time 8×: 400 frames → 50 features (real factor: 8 = 2³ layers).\n"
                    "3. The Speller starts with ⟨sos⟩. Attention scores all 50 encoder frames and blends the relevant ones into a context vector.\n"
                    "4. From that context it emits ⟨h⟩; attention moves to later frames; it emits ⟨i⟩, then ⟨eos⟩.\n"
                    "5. Beam search keeps the top 32 spellings and an n-gram LM reranks them (λ = 0.008, real).\n\n"
                    "(400 frames and 50 features are toy values; the 8× compression, beam 32 and λ are real.)"),
    "walkthrough": [
        {"title": "Listen", "what": "Three pyramid BLSTM layers (512 nodes each) compress filterbanks 8×.", "why": "Fewer, richer time steps for the decoder."},
        {"title": "Attend", "what": "For each character, attention scores all encoder frames and blends the relevant ones.", "why": "Produces a soft alignment with no HMM or lexicon."},
        {"title": "Spell", "what": "A 2-layer LSTM emits one character per step, conditioned on all previous ones.", "why": "No independence assumption between characters."},
        {"title": "Decode and rescore", "what": "Beam search (width 32) keeps top hypotheses; an n-gram LM reranks (λ=0.008).", "why": "Rescoring alone: 14.1 → 10.3 clean WER."},
    ],
    "pseudocode": ("def las_step(filterbanks, encoder, speller, lam=0.008):            # 10ms frames; beam=32 at decode\n"
                   "    # Step 1 - Listen: 3 pyramid BLSTM layers (512 nodes) compress time 8x\n"
                   "    h = encoder(filterbanks)                     # U = T/8 encoder vectors\n"
                   "    # Step 2 - Attend: energy of decoder state vs each frame, softmax to weights\n"
                   "    e = [dot(phi(s_i), psi(h_u)) for h_u in h]   # content-based attention\n"
                   "    alpha = softmax(e); c_i = blend(alpha, h)\n"
                   "    # Step 3 - Spell: 2-layer LSTM emits next character given (c_i, s_i)\n"
                   "    y_next = speller(c_i, s_i)\n"
                   "    # Step 4 - Decode: beam search (32), rescore with n-gram LM weighted lambda\n"
                   "    beams = beam_search(speller, encoder, width=32)\n"
                   "    return max(beams, key=lambda y: logp(y) / len(y) + lam * logp_lm(y))"),
    "results_table": {
        "caption": "Google voice-search task: WER (%) on clean and noisy test sets, beam width 32.",
        "columns": ["Model", "Clean WER", "Noisy WER"],
        "rows": [
            ["CLDNN-HMM (state of the art)", "8.0", "8.9"],
            ["LAS", "16.2", "19.0"],
            ["LAS + LM rescoring", "12.6", "14.7"],
            ["LAS + sampling", "14.1", "16.5"],
            ["LAS + sampling + LM rescoring", "10.3", "12.0"],
        ],
        "source": "Table 1",
    },
    "metrics": [
        {"name": "WER", "meaning": "word errors per 100 words on the clean/noisy test sets", "better": "lower", "context": "LAS+LM: 10.3 clean / 12.0 noisy vs CLDNN-HMM 8.0 / 8.9 (Table 1)"},
        {"name": "Oracle WER", "meaning": "WER if rescoring always picked the beam's best hypothesis", "better": "lower", "context": "4.3 clean / 5.5 noisy — headroom left in beam search (Sec. 4.2)"},
    ],
    "results_takeaways": [
        {"claim": "One network replaces the whole HMM-plus-lexicon pipeline.", "evidence": "LAS reaches 10.3% clean WER with no alignment, no lexicon, no CTC independence.", "source": "Table 1"},
        {"claim": "Scheduled sampling closes most of the train-test mismatch.", "evidence": "Sampling past characters 10% of the time improves clean WER 16.2 → 14.1.", "source": "Table 1"},
        {"claim": "Attention alignments come out monotonic on their own.", "evidence": "Visualizations show correct character-to-audio alignment with no location priors.", "source": "Figure 2"},
    ],
    "remember": [
        "LAS = Listen (pyramid BLSTM) + Attend (content attention) + Spell (LSTM).",
        "No lexicon, no HMM, no CTC independence — characters depend on all prior ones.",
        "Attention alignments emerge monotonic without any location prior.",
    ],
    "self_check": [
        {"q": "Why is character-level output hard for the decoder?", "a": "Output length differs from input length, so attention must learn where to look at every step."},
        {"q": "What mismatch does scheduled sampling fix?", "a": "Training uses ground-truth past characters, inference uses its own — feeding sampled characters bridges the gap."},
        {"q": "How close does LAS get to the production system?", "a": "Within 2.5 absolute WER on clean (10.3 vs 8.0) and about 3 on noisy."},
    ],
    "prerequisites_v2": [
        {"concept": "Encoder-decoder", "one_line": "one network reads, another writes", "learn": "encoder-decoder"},
        {"concept": "Attention", "one_line": "soft, learned lookup over input positions", "learn": "attention"},
        {"concept": "RNN/LSTM", "one_line": "recurrent networks for sequences", "learn": "rnn-lstm"},
        {"concept": "Tokenization", "one_line": "splitting text into model-visible units", "learn": "tokenization"},
        {"concept": "Decoding", "one_line": "searching over outputs at inference time", "learn": "decoding"},
    ],
}

if __name__ == "__main__":
    apply("data/papers/speech/las-icassp2016.json", FIELDS, tldr=TLDR, key_equations=KEY_EQS)