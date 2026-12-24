"""HiFi-GAN (NeurIPS 2020) -> SPEC_V2 fields."""
from v2_apply import apply

TLDR = ("HiFi-GAN turns mel-spectrograms into near-human waveforms with two critics: one "
        "hears pitch periods (MPD), one hears smoothness (MSD). MOS 4.36 vs human 4.45, "
        "167.9x real-time on V100.")

KEY_EQS = [
    {
        "latex": "\\mathcal{L}_{G}=\\sum_{k=1}^{K}\\Big[\\mathcal{L}_{Adv}(G;D_{k})+\\lambda_{fm}\\mathcal{L}_{FM}(G;D_{k})\\Big]+\\lambda_{mel}\\mathcal{L}_{Mel}(G)",
        "explanation": "Final generator objective decomposed over the K sub-discriminators of MPD and MSD: each sub-discriminator contributes its own adversarial and feature-matching terms, plus the single mel loss. The discriminator objective L_D is the analogous sum of LSGAN terms over sub-discriminators.",
        "intuition": "One loss trains the generator against every critic: fool them, match their features, and stay anchored to the target spectrogram.",
        "symbols": [
            {"symbol": "D_{k}", "meaning": "The K sub-discriminators of MPD and MSD"},
            {"symbol": "\\mathcal{L}_{Adv}", "meaning": "Adversarial term: fool the critic"},
            {"symbol": "\\mathcal{L}_{FM}", "meaning": "Feature-matching term: imitate critic internals"},
            {"symbol": "\\lambda_{fm}=2", "meaning": "Weight of the feature-matching term"},
            {"symbol": "\\lambda_{mel}=45", "meaning": "Weight of the mel reconstruction loss"},
        ],
    },
    {
        "latex": "\\mathcal{L}_{Mel}(G)=\\mathbb{E}_{(x,s)}\\Big[\\,\\|\\phi(x)-\\phi(G(s))\\|_{1}\\,\\Big]",
        "explanation": "Mel-spectrogram reconstruction loss (L1) between ground-truth and synthesized waveforms mapped through mel-spectrogram transform φ, weighted λ_mel=45 in the generator objective. Anchors the output to the input condition and stabilizes early adversarial training.",
        "intuition": "Score the audio in spectrogram space, not raw samples: it anchors the output and keeps early GAN training stable.",
        "symbols": [
            {"symbol": "\\phi", "meaning": "Mel-spectrogram transform mapping audio to spectra"},
            {"symbol": "x", "meaning": "Ground-truth waveform"},
            {"symbol": "G(s)", "meaning": "Generated waveform from mel condition s"},
            {"symbol": "\\|\\cdot\\|_{1}", "meaning": "L1 distance between spectra"},
            {"symbol": "\\lambda_{mel}=45", "meaning": "Weight that anchors output to the condition"},
        ],
    },
]

FIELDS = {
    "one_liner": "A GAN that hears pitch: its multi-period critic reshapes the waveform at primes [2,3,5,7,11] — MOS 4.36 near human, 167.9× real-time.",
    "keywords": [
        {"term": "vocoder", "meaning": "turns mel-spectrograms back into raw waveforms"},
        {"term": "MPD", "meaning": "critic reshapes audio at prime periods to hear pitch", "foundation": "gan"},
        {"term": "MSD", "meaning": "critic pools audio at three scales to hear flow"},
        {"term": "MRF", "meaning": "generator block summing residual layers of different widths"},
        {"term": "transposed convolution", "meaning": "upsampling convolution that stretches spectrogram to waveform", "foundation": "convolution"},
        {"term": "LSGAN", "meaning": "least-squares adversarial loss with stable gradients", "foundation": "gan"},
        {"term": "MOS", "meaning": "human quality rating from 1 to 5"},
    ],
    "time_to_read": {"quick": 5, "full": 15},
    "read_first": ["tacotron2-icassp2018"],
    "read_next": ["vits-icml2021"],
    "diagram": {
        "mermaid": ("flowchart TD\n"
                 "    A[\"80-band mel-spectrogram (hop 256)\"] --> B[\"Transposed convs: kernels 16, 16, 4, 4\"]\n"
                 "    B --> C[\"MRF blocks: kernels 3, 7, 11 + dilations\"]\n"
                 "    C --> D[\"Generated waveform (22.05 kHz)\"]\n"
                 "    D --> E[\"MPD: reshape at periods 2, 3, 5, 7, 11\"]\n"
                 "    D --> F[\"MSD: pool audio at x1, x2, x4\"]\n"
                 "    E --> G[\"Critics score real vs fake\"]\n"
                 "    F --> G\n"
                 "    G --> H[\"Generator: LSGAN + feature matching + mel loss\"]"),
        "caption": "Read top to bottom: mel becomes waveform in one parallel pass, then two critic families judge real vs fake and push the generator.",
    },
    "idea_in_5": ("TTS pipelines split the job: a model writes the spectrogram, a vocoder sings the waveform. "
                  "HiFi-GAN's insight is that speech is periodic, and old critics average away exactly that. "
                  "Its multi-period discriminator reshapes audio at prime periods to hear pitch, while MSD hears flow. "
                  "The generator fuses residual blocks of many receptive fields. "
                  "MOS 4.36 vs human 4.45, at 167.9× real-time speed on V100."),
    "analogy": ("Like a food critic who tastes a dish at different spoon sizes: one sip every third spoonful "
                "catches rhythm (periodicity), one from a smooth purée catches flow. "
                "The break: HiFi-GAN trains two critics — one sips on a rhythm, the other on smoothness — and the cook improves."),
    "toy_example": ("## Why prime periods\n\n"
                    "1. A voiced sound is a wave repeating every **p** samples — say p = 100 (toy number; human pitch runs ~50–300 Hz).\n"
                    "2. MPD reshapes the waveform into rows of **p** samples and convolves only within columns — it sees the rhythm.\n"
                    "3. MSD instead average-pools: pooling by 4 blurs a 100-sample period into a smooth hum — pitch evidence destroyed.\n"
                    "4. **Probe (real paper numbers):** on sine-wave tests at a 99.9% ratio, MPD discriminates 85.3% of the time; MSD gets 50.4% — chance.\n"
                    "5. Five prime periods **[2,3,5,7,11]** keep the five critics' views from overlapping.\n\n"
                    "(p = 100 is a toy value; the probe numbers and prime periods are real.)"),
    "walkthrough": [
        {"title": "Stretch the spectrogram", "what": "Transposed convolutions with kernels [16,16,4,4] expand 256-hop mel to 22.05 kHz samples.", "why": "One parallel pass replaces sample-by-sample synthesis."},
        {"title": "Filter through MRF", "what": "Each layer sums residual blocks with kernels 3, 7, 11 and several dilations.", "why": "The generator sees short and long patterns at once."},
        {"title": "Judge with two critics", "what": "MPD reshapes audio at periods 2, 3, 5, 7, 11; MSD judges raw, ×2, ×4 pooled audio.", "why": "Periodicity and flow need different ears."},
        {"title": "Train with three losses", "what": "LSGAN adversarial loss plus feature matching (λ=2) and mel L1 (λ=45).", "why": "Mel loss anchors output and stabilizes early training."},
    ],
    "pseudocode": ("def hifigan_step(mel, real_wav, G, D):               # LJSpeech: 80-band mel, hop 256, 22.05 kHz\n"
                   "    # Step 1 - generator: transposed convs k=[16,16,4,4], then MRF blocks (kernels 3/7/11)\n"
                   "    fake = G(mel)\n"
                   "    # Step 2 - critics score: MPD reshapes at prime periods [2,3,5,7,11], MSD pools x1/x2/x4\n"
                   "    score_real = [d(view(real_wav)) for d in D]\n"
                   "    score_fake = [d(view(fake)) for d in D]\n"
                   "    # Step 3 - LSGAN: squared error pulls real->1, fake->0 (non-vanishing gradients)\n"
                   "    loss_D = sq_diff(score_real, 1) + sq_diff(score_fake, 0)\n"
                   "    # Step 4 - generator: fool critics + feature matching (x2) + mel L1 (x45)\n"
                   "    loss_G = fool(fake, D) + 2 * feat_match(D, real_wav, fake) + 45 * l1(mel(real_wav), mel(fake))\n"
                   "    return loss_D, loss_G"),
    "results_table": {
        "caption": "LJSpeech spectrogram inversion: MOS (± CI in paper) and synthesis speed relative to real time (×RT).",
        "columns": ["Model", "MOS", "Params (M)", "CPU (×RT)", "V100 (×RT)"],
        "rows": [
            ["Ground truth", "4.45", "—", "—", "—"],
            ["WaveNet (MoL)", "4.02", "24.73", "—", "×0.003"],
            ["WaveGlow", "3.81", "87.73", "×0.21", "×22.75"],
            ["MelGAN", "3.79", "4.26", "×6.59", "×645.73"],
            ["HiFi-GAN V1", "4.36", "13.92", "×1.43", "×167.86"],
            ["HiFi-GAN V3", "4.05", "1.46", "×13.44", "×1186.80"],
        ],
        "source": "Table 1",
    },
    "metrics": [
        {"name": "MOS", "meaning": "human listeners rate naturalness from 1 to 5", "better": "higher", "context": "HiFi-GAN V1 4.36 vs ground truth 4.45 (Table 1)"},
        {"name": "Synthesis speed", "meaning": "kHz of audio generated per second vs real time", "better": "higher", "context": "V1: 167.9× real-time on V100; V3: 13.4× on CPU (Table 1)"},
        {"name": "Probe accuracy", "meaning": "share of true vs fake sine-wave probes caught", "better": "higher", "context": "MPD 85.3% vs MSD 50.4% at 99.9% ratio (Table 6)"},
    ],
    "results_takeaways": [
        {"claim": "Both critic types are needed; either alone collapses quality.", "evidence": "V3 scores 4.10; without MPD it drops to 2.28, without MSD to 3.74.", "source": "Table 2"},
        {"claim": "Prime periods matter: power-of-two periods lose 0.20 MOS.", "evidence": "Periods 2,4,8,16,32 score 3.90 vs 4.10 for [2,3,5,7,11].", "source": "Table 2"},
        {"claim": "MPD generalizes: added to MelGAN it gains +0.47 MOS.", "evidence": "MelGAN rises from 2.88 to 3.35 when its critic is replaced by MPD.", "source": "Table 2"},
    ],
    "remember": [
        "HiFi-GAN turns mel-spectrograms into 22.05 kHz waveforms in one parallel pass.",
        "MPD reshapes audio at prime periods; MSD pools audio at x1, x2, x4.",
        "Mel loss and feature matching stabilize training; V1 hits MOS 4.36 fast.",
    ],
    "self_check": [
        {"q": "Why does MSD destroy the periodicity that MPD preserves?", "a": "Average-pooling smooths the waveform; a repeating pattern blurs into a hum, hiding pitch evidence."},
        {"q": "What happens if you drop the mel loss?", "a": "MOS falls from 4.10 to 3.25; the generator drifts without a spectrogram-space anchor."},
        {"q": "Which generator trades quality for speed?", "a": "V3: 1.46M params, 13.4× real-time on CPU, but MOS 4.05 — below V1's 4.36."},
    ],
    "prerequisites_v2": [
        {"concept": "GAN", "one_line": "a generator and discriminator competing in training", "learn": "gan"},
        {"concept": "Mel-spectrogram", "one_line": "compressed time-frequency image of sound", "learn": "spectrogram"},
        {"concept": "Transposed convolution", "one_line": "learned upsampling from spectrogram grid to samples", "learn": "convolution"},
        {"concept": "Residual block", "one_line": "layer that adds its output back to its input", "learn": "residual-connection"},
    ],
}

if __name__ == "__main__":
    apply("data/papers/speech/hifigan-neurips2020.json", FIELDS, tldr=TLDR, key_equations=KEY_EQS)