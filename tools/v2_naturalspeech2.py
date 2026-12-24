"""NaturalSpeech 2 (ICLR 2024) -> SPEC_V2 fields."""
from v2_apply import apply

TLDR = ("NaturalSpeech 2 skips discrete tokens: a codec sums residual quantizers into continuous "
        "latents (12.5 ms frames) that diffusion generates non-autoregressively from text. A 3-second "
        "speech prompt clones the voice; 44K hours, 400M parameters, naturalness matching ground truth.")

KEY_EQS = [
    {
        "latex": "h = f_{\\rm enc}(x),\\quad \\{e^{i}_{j}\\}^{R}_{j=1} = f_{\\rm rvq}(h^{i}),\\quad z^{i} = \\sum^{R}_{j=1} e^{i}_{j},\\quad x = f_{\\rm dec}(z)",
        "explanation": "The codec workflow: the encoder maps waveform x to frame-level hidden h; the RVQ produces R residual embeddings per frame; their SUM z is the continuous latent vector that serves as the diffusion target; the decoder regenerates the waveform from z. One vector per 12.5 ms frame keeps sequences short while the many quantizers preserve fine acoustic detail.",
        "intuition": "Residual quantizers polish what the last one missed; summing them gives one rich vector per 12.5 ms frame.",
        "symbols": [
            {"symbol": "f_{\\rm enc}", "meaning": "Audio encoder: waveform to frame-level hidden h"},
            {"symbol": "f_{\\rm rvq}", "meaning": "R residual vector quantizers over h"},
            {"symbol": "z^{i}", "meaning": "Sum of R embeddings — the continuous latent of frame i"},
            {"symbol": "f_{\\rm dec}", "meaning": "Audio decoder: latents back to waveform"},
            {"symbol": "R", "meaning": "Number of residual quantizers"},
        ],
    },
    {
        "latex": "\\mathcal{L}_{\\rm diff} = \\mathbb{E}_{z_{0},t}\\left[\\|\\hat{z}_{0}-z_{0}\\|_{2}^{2} + \\|\\Sigma_{t}^{-1}(\\rho(\\hat{z}_{0},t)-z_{t})-\\nabla\\log p_{t}(z_{t})\\|_{2}^{2} + \\lambda_{\\rm ce-rvq}\\mathcal{L}_{\\rm ce-rvq}\\right]",
        "explanation": "The diffusion training loss: a data-prediction term, a score-matching term (the score computed from the predicted ẑ₀), and the RVQ cross-entropy regularizer. The CE term classifies, per residual quantizer j, the correct codebook ID from the residual vector's distances to all embeddings — regularizing the continuous prediction and enabling efficient storage of token IDs. λ_ce-rvq = 0.1.",
        "intuition": "Guess the clean latent, grade the guess two ways, and force each quantizer to still pick the right ID.",
        "symbols": [
            {"symbol": "\\hat{z}_{0}", "meaning": "Latent predicted by the denoiser from z_t"},
            {"symbol": "z_{0}", "meaning": "True codec latent (diffusion target)"},
            {"symbol": "\\nabla\\log p_{t}", "meaning": "Score of the noised latent distribution"},
            {"symbol": "\\mathcal{L}_{\\rm ce-rvq}", "meaning": "Cross-entropy on correct codebook IDs"},
            {"symbol": "\\lambda_{\\rm ce-rvq}=0.1", "meaning": "Weight on the RVQ regularizer"},
        ],
    },
]

FIELDS = {
    "one_liner": "NaturalSpeech 2 generates continuous codec latents with diffusion instead of tokens: 3-second prompts clone voices, naturalness rivals ground truth.",
    "keywords": [
        {"term": "neural audio codec", "meaning": "waveform to latents and back: encoder, residual quantizers, decoder", "foundation": "vector-quantization"},
        {"term": "latent diffusion", "meaning": "denoise codec latents from Gaussian noise in 150 Euler steps", "foundation": "diffusion"},
        {"term": "speech prompting", "meaning": "3-second reference audio clones timbre and prosody zero-shot"},
        {"term": "RVQ sum trick", "meaning": "sum residual embeddings: one continuous vector, no R-times-longer tokens"},
        {"term": "duration/pitch predictor", "meaning": "sets phoneme-level duration and pitch before denoising"},
        {"term": "non-autoregressive generation", "meaning": "parallel denoising avoids token-by-token skipping and repeating", "foundation": "decoding"},
        {"term": "source-aware diffusion", "meaning": "same reverse ODE also does voice conversion and enhancement"},
        {"term": "CMOS/SMOS", "meaning": "subjective naturalness and speaker-similarity opinion scores"},
    ],
    "time_to_read": {"quick": 7, "full": 20},
    "read_first": ["vits-icml2021", "hifigan-neurips2020"],
    "read_next": ["effuse-interspeech2024", "voicebox-neurips2023"],
    "diagram": {
        "mermaid": ("flowchart TD\n"
                    "    A[\"Text (phonemes)\"] --> B[\"Phoneme encoder + duration/pitch predictor\"]\n"
                    "    B --> D[\"Diffusion: 150 Euler ODE steps\"]\n"
                    "    C[\"Noise z_T ~ N(0, tau^-1 I), tau = 1.2^2\"] --> D\n"
                    "    E[\"3 s speech prompt\"] --> F[\"Codec encoder f_enc\"]\n"
                    "    F --> G[\"R residual quantizers: sum embeddings -> continuous latents\"]\n"
                    "    G --> D\n"
                    "    D --> H[\"Codec decoder f_dec -> waveform\"]"),
        "caption": "Read top to bottom: text lays down duration and pitch, noise is denoised into the codec's continuous latents, and the decoder rebuilds the waveform.",
    },
    "idea_in_5": ("Token TTS turns speech into long discrete sequences; autoregressive prediction skips or repeats words. "
                  "NaturalSpeech 2 stays continuous: a codec's residual quantizers sum into one latent per 12.5 ms frame. "
                  "A diffusion model denoises them from text plus a 3-second speech prompt, in parallel; no token order to get wrong. "
                  "Trained on 44K hours, it matches ground-truth naturalness on LibriSpeech and scores zero errors on 50 hard sentences. "
                  "It even sings in a novel voice from a speech-only prompt."),
    "analogy": ("Discrete-token TTS is spellcheck by relay: each token depends on the last, so one stumble cascades. "
                "Diffusion is sculpting: start from a lump of noise, carve the shape in parallel passes. "
                "The break: NaturalSpeech 2 carves in the codec's continuous latent space, where detail survives without token order."),
    "toy_example": ("## One vector per frame\n\n"
                    "1. A 16 kHz waveform passes the encoder — a 200× downsample gives one hidden vector per 12.5 ms frame.\n"
                    "2. R residual quantizers each pick the nearest codebook entry to what the previous ones missed; NaturalSpeech 2 stores the IDs plus embeddings.\n"
                    "3. Instead of emitting R tokens, sum the embeddings: z = e₁ + e₂ + … + e_R — one continuous vector, fine detail kept.\n"
                    "4. **Real numbers:** the codec trains 440K steps (Adam, lr 2e-4); the diffusion model then trains 300K steps (lr 5e-4) and samples with 150 Euler steps at τ = 1.2².\n"
                    "5. Why not tokens? R quantizers make sequences R times longer — that length is exactly what breaks autoregressive prediction.\n\n"
                    "(200×, 440K/300K steps, 150 Euler steps, τ = 1.2² are real; the framing is the toy part.)"),
    "walkthrough": [
        {"title": "Train the codec", "what": "Encoder and R residual quantizers; latent = sum of embeddings; decoder rebuilds the waveform.", "why": "Continuous latents keep detail without long sequences."},
        {"title": "Plan duration and pitch", "what": "Phoneme encoder plus predictors lay out frame counts and contour for the prompt's voice.", "why": "Diffusion needs a rhythm plan to follow."},
        {"title": "Denoise in parallel", "what": "Sample z_T from N(0, I/τ), τ = 1.2²; integrate the reverse ODE in 150 Euler steps.", "why": "One parallel pass — no AR error propagation."},
        {"title": "Decode and filter", "what": "Decoder turns latents into waveform; sample several noises, keep the best by a speech scoring model.", "why": "Scoring lifts the CMOS of the final samples."},
        {"title": "Reuse for conversion", "what": "Source-aware diffusion runs the same ODE for voice conversion and speech enhancement.", "why": "One model, three speech-to-speech jobs."},
    ],
    "pseudocode": ("def ns2_generate(phonemes, prompt_wav, codec, diff, steps=150, tau=1.2**2):\n"
                   "    # Step 1 - codec: latents are the SUM of R residual-quantizer embeddings (codec trained 440K steps, Adam lr 2e-4)\n"
                   "    z_prompt = codec.rvq_sum(codec.enc(prompt_wav))   # one continuous vector per 12.5 ms frame\n"
                   "    # Step 2 - plan: phoneme encoder + duration/pitch predictor set frame count and contour\n"
                   "    dur, pitch = predict_dur_pitch(phonemes, ref=z_prompt)\n"
                   "    # Step 3 - denoise: sample z_T ~ N(0, I/tau); Euler-integrate the reverse ODE in 150 steps\n"
                   "    z = randn(T(dur)) / tau\n"
                   "    for t in linspace(1.0, 0.0, steps):\n"
                   "        z = z + euler_update(z, score(z, t, phonemes, dur, pitch), t)\n"
                   "    # Step 4 - decode to waveform; sample several noises, keep the best via a speech scoring model\n"
                   "    wav = codec.dec(z)\n"
                   "    # Step 5 - source-aware: start the same ODE from real latents for voice conversion/enhancement\n"
                   "    return wav"),
    "results_table": {
        "caption": "CMOS vs NaturalSpeech 2 (12 judges, 20 utterances, 3 s prompts, speech-scoring-model filtering): NS2 sits at zero — on par with ground truth on LibriSpeech; YourTTS trails by 0.65/0.58.",
        "columns": ["System", "LibriSpeech", "VCTK"],
        "rows": [
            ["Ground Truth", "+0.04", "−0.30"],
            ["YourTTS", "−0.65", "−0.58"],
            ["NaturalSpeech 2", "0.00", "0.00"],
        ],
        "source": "Table 3",
    },
    "metrics": [
        {"name": "CMOS", "meaning": "comparative mean opinion score, judged relative to a reference", "better": "higher", "context": "NS2 0.00 vs GT +0.04 on LibriSpeech — on par (Table 3)"},
        {"name": "SMOS", "meaning": "speaker-similarity opinion score between synthesis and prompt", "better": "higher", "context": "NS2 3.28 vs YourTTS 2.03 on LibriSpeech (Table 5)"},
        {"name": "WER", "meaning": "word error rate of synthesized speech under a CTC ASR", "better": "lower", "context": "NS2 2.26 vs YourTTS 7.10 on LibriSpeech; 6.99 beats GT 9.49 on VCTK (Table 6)"},
    ],
    "results_takeaways": [
        {"claim": "Synthesized speech is judged as natural as ground truth on LibriSpeech.", "evidence": "CMOS +0.04 for GT vs NS2 0.00 counts as on par; the VCTK gap is −0.30.", "source": "Table 3"},
        {"claim": "Speaker similarity beats YourTTS by 1.25 and 0.77 SMOS.", "evidence": "NS2 3.28/3.20 vs YourTTS 2.03/2.43 on LibriSpeech/VCTK with 3 s prompts.", "source": "Table 5"},
        {"claim": "Zero-shot WER rivals real recordings — and beats them on VCTK.", "evidence": "NS2 2.26 vs GT 1.94 on LibriSpeech; 6.99 vs 9.49 on VCTK; YourTTS 7.10/14.80.", "source": "Table 6"},
    ],
    "remember": [
        "Residual quantizers sum into continuous latents — no R-times-longer token sequences.",
        "Diffusion generates all frames in parallel: zero errors on the 50 hardest sentences.",
        "A 3-second speech prompt is enough for zero-shot voice cloning and singing.",
    ],
    "self_check": [
        {"q": "Why sum RVQ embeddings instead of emitting token IDs?", "a": "IDs give R-times-longer sequences that break AR models; the sum keeps detail in one vector per frame."},
        {"q": "What makes NS2 robust on hard sentences?", "a": "Non-autoregressive parallel denoising — no alignment to drift, so no repeats or skips (0% error rate)."},
        {"q": "How does voice conversion reuse the same model?", "a": "Source-aware diffusion: run the reverse ODE from real latents so source information survives into the target voice."},
    ],
    "prerequisites_v2": [
        {"concept": "Vector quantization", "one_line": "snap vectors to codebook entries; RVQ snaps residuals", "learn": "vector-quantization"},
        {"concept": "Diffusion", "one_line": "generate by denoising Gaussian noise step by step", "learn": "diffusion"},
        {"concept": "Encoder-decoder", "one_line": "compress to latents, reconstruct from latents", "learn": "encoder-decoder"},
        {"concept": "Decoding", "one_line": "generate sequences token by token vs all at once", "learn": "decoding"},
        {"concept": "Attention", "one_line": "let each position pull relevant context", "learn": "attention"},
    ],
}

if __name__ == "__main__":
    apply("data/papers/speech/naturalspeech2-iclr2024.json", FIELDS, tldr=TLDR, key_equations=KEY_EQS)