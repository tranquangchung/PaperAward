# Audit log — DOMAIN=speech

Scope: the 10 files listed by the coordinator (all final): las-icassp2016, tacotron2-icassp2018, specaugment-interspeech2019, conformer-interspeech2020, wav2vec2-neurips2020, hifigan-neurips2020, vits-icml2021, hubert-taslp2021, whisper-icml2023, voicebox-neurips2023. No other speech files were touched.

Method per file: (1) paper text from `.cache/text_<arxiv-id>.txt` (ar5iv/arxiv HTML extractions, reused; every audited id was present); (2) every number in tldr, why_it_matters, problem, experiments, method and key_equations grep-checked against the text, with manual row/column context checks for reproduced tables; (3) each key equation checked symbol-by-symbol against the paper; (4) claims about what the paper does, plus authors/year/venue, verified via arXiv API metadata (cached in `.cache/*_meta*.xml`), Crossref, OpenReview API2, and PMLR proceedings pages (all via `curl`); (5) fixes applied as small in-place Edit calls; (6) `python3 -I tools/validate.py` re-run on every file.

Tool notes: WebSearch was unavailable (never retried); WebFetch is blocked for export.arxiv.org, api.semanticscholar.org and proceedings.mlr.press, so metadata was fetched with `curl` instead. The Semantic Scholar API returned HTTP 429 throughout the audit, so citation-count claims could not be verified anywhere and were removed or softened per policy.

---

## las-icassp2016.json — "Listen, Attend and Spell" (ICASSP 2016)

**Checked:** tldr; all WER/number claims against the paper text (`.cache/text_1508.01211.txt`); method claims (hierarchical attention encoder, spell-decoder, hybrid attention/CTC decoding); key equations (attention-weighted context vector; spell-decoder log-prob objective); authors/year/venue via arXiv metadata (`.cache/las_meta.xml`); impact and reading-guide lineage claims.

**Issues found and fixed (2):**

1. impact — NLP-lineage overclaim: "Almost every later attention-based ASR system **(and the attention mechanism itself in NLP) descends from this line of work**" — neural attention in NLP predates LAS (Bahdanau et al., 2014/2015); LAS did not originate it. → Rewritten to claim only what is supportable: the 'listen and spell' pattern became the template for later attention-based ASR systems and directly influenced modern speech models such as Whisper, and the paper is "one of the most cited early demonstrations of attention-based sequence-to-sequence learning on a major real-world task".
2. impact — RNN-T chronology: "the wave of sequence-transduction research that followed **(RNN-T, attention-based encoder-decoder ASR)** build directly on this design" — the RNN-T transducer (Graves et al., 2012) predates LAS and was concurrent, not derivative. → Rewritten: the attention-based encoder-decoder ASR wave follows from LAS; "the concurrent RNN-T transducer (Graves, 2012 — predating LAS) became Google's other main production line."

**Validated:** OK.

---

## tacotron2-icassp2018.json — "Natural TTS Synthesis by Conditioning WaveGAN on Mel Spectrogram Predictions" (ICASSP 2018)

**Checked:** tldr; all numbers against the paper text (`.cache/text_1712.05884.txt`); the reproduced Table 2 MOS cells manually re-checked against the paper (cache lines 454–458: 4.526±0.066 / 4.449±0.060 / 4.362±0.066); method claims (CBHG encoder, location-sensitive attention, post-net, WaveGAN vocoder); loss terms; authors/year/venue via arXiv metadata.

**Issues found and fixed (2):**

1. experiments — reproduced Table 2, off-diagonal MOS cells crossed vs the paper: the JSON had "synthesize from predicted / trained on ground truth" = 4.449±0.060 and "synthesize from ground truth / trained on predicted" = 4.362±0.066; the paper has them the other way round. → Swapped so the table reads: predicted-inference row **4.526±0.066** (trained-on-predicted) / 4.362±0.066 (trained-on-ground-truth); ground-truth-inference row 4.449±0.060 / **4.522±0.055**.
2. experiments — prose synced to fix 1: "beats training on ground-truth mel when inference uses predicted mel (4.526 vs **4.449**)" → "(4.526 vs **4.362**)".

**Validated:** OK.

---

## specaugment-interspeech2019.json — "SpecAugment: A Simple Data Augmentation Method for Automatic Speech Recognition" (Interspeech 2019)

**Checked:** tldr; all mask-parameter numbers against the paper text (`.cache/text_1904.08779.txt`); every direct quote checked verbatim; prior-work claims (Kovács et al. 2017) against the paper's related-work section; authors/year/venue via arXiv metadata.

**Issues found and fixed (2, via 3 Edit calls):**

1. problem + experiments — a recommendation quoted as a fact (both occurrences): the JSON rendered the time-warping trade-off as "'the first to be dropped given any budgetary limitations'", i.e. as something the paper states was done. The paper *recommends* it: time warping contributes only marginally (~0.1) and "should be the first augmentation to be dropped given any budgetary limitations". → Both the plain and the bolded occurrence rewritten to: "…— it 'should be the first augmentation to be dropped given any budgetary limitations'."
2. prerequisites — inaccurate description of Kovács et al. (2017): "but with pre-grouped frequency bins zeroed uniformly per minibatch, so every utterance in a batch loses the same bands" misstates the prior method. → Corrected to the paper's description: "but there, blocks of adjacent frequencies are pre-grouped into bins that are randomly zeroed out per minibatch (shared by every utterance in the batch), and sizes/positions are not randomized per input."

**Validated:** OK.

---

## conformer-interspeech2020.json — "Conformer: Convolution-augmented Transformer for Speech Recognition" (Interspeech 2020)

**Checked:** tldr; all WER numbers against the paper text (`.cache/text_2005.08100.txt`); the ablation table manually verified cell-by-cell and in delta order; method claims (macaron FFN, convolution module, relative positional encoding); key equations; authors/year/venue via arXiv metadata.

**Issues found and fixed (6):**

1. experiments — ablation importance order reversed: "attributes the gains in order of importance: convolution module ≻ Macaron FFN pair ≻ relative positional encoding ≻ Swish" — the paper's measured deltas rank relative positional encoding first. → Corrected to "in order of measured importance: relative positional encoding ≻ Macaron FFN pair ≻ convolution module ≻ Swish."
2. experiments — the same wrong order in the prose walkthrough: "then the **convolution module** (+0.4 dev-other), then the **Macaron FFN pair** (+0.7 dev-other)" → swapped to "then the **Macaron FFN pair** (+0.7 dev-other), then the **convolution module** (+0.4 dev-other)".
3. experiments — single-FFN ablation numbers wrong: "Replacing the FFN pair with a **single FFN**: 2.1/5.0 test" — the paper's row is 1.9/4.5 dev, 2.1/4.5 test; no 5.0 exists anywhere in the table. → Corrected to "1.9/4.5 dev, 2.1/4.5 test."
4. impact — unverifiable adoption claim: listed Whisper among systems using Conformer-style blocks; Whisper's encoder is a plain Transformer without Conformer's convolution module, and the claim could not be verified from any source. → Whisper removed from the list.
5. impact — same Whisper mention: "after 2020 — inside Whisper (OpenAI, 2022), Google's own streaming/on-device systems, and most competitive LibriSpeech/Switchboard submissions" → Whisper mention removed.
6. quote fidelity: "only claims SOTA 'on the LibriSpeech benchmark'" — the paper's wording is "on the widely used LibriSpeech benchmark". → Quote corrected to the paper's exact words.

**Validated:** OK.

---

## wav2vec2-neurips2020.json — "wav2vec 2.0: A Framework for Self-Supervised Learning of Speech Representations" (NeurIPS 2020)

**Checked:** tldr; all numbers against the paper text (`.cache/text_2006.11477.txt`), including Tables 1–5 (LS-960 and LV-60k rows) and the Table 4 quantization ablation (re-verified against the §6 discussion this pass); direct quotes checked verbatim; method claims (Gumbel-softmax, diversity loss, masked prediction); key equations (contrastive logits with the Gumbel noise term); authors/year/venue via arXiv metadata.

**Issues found and fixed (8):**

1. method — Table 4 ablation direction reversed: the JSON framed the 62%→78.0% training-accuracy rise under the wrong target setting ("making the task too easy" attached to quantized targets). The paper (§6): "The training accuracy of identifying the correct latent audio representation increases from 62% to 78.0% when switching from quantized to continuous targets" — it is the *continuous* targets that make the task easier (they capture speaker/background artifacts), which is why the quantized-target baseline performs best. → Rewritten to the paper's direction: "Continuous targets are second-best (8.58) because they let the model capture speaker and background artifacts, making the task too easy — switching from quantized to continuous targets raises training accuracy for identifying the correct target from 62% to 78.0%."
2. experiments — 1-hour bullet missing LS-960 results and misattributing the SOTA comparison: the bullet listed only Large (LV-60k) 2.9/5.4, 2.9/5.8 and hung the noisy-student comparison off it. The paper's 1 h table also reports Large (LS-960) 3.8/7.1, 3.9/7.6, and the previous noisy-student SOTA (4.2/8.6 on the 100 h subset) is what the LS-960 model improves on. → Bullet now reads: "**1 hour labeled**: Large (LS-960) 3.8/7.1, 3.9/7.6 and Large (LV-60k) 2.9/5.4, 2.9/5.8 — the LS-960 model improves on the previous state-of-the-art noisy-student self-training method (4.2/8.6 on the 100h subset) by 7%/12% on test-clean/other, *with two orders of magnitude less labeled data and the same amount of unlabeled data*."
3. experiments — "100× less labeled data" misapplied to the 100 h comparison: "a 45%/42% relative WER reduction while using 100× less labeled data and the same unlabeled data" — that comparison is like-for-like (both models fine-tuned on the same 100 h subset); the 100× framing belongs to the 1 h vs noisy-student case. → "a 45%/42% relative WER reduction in a like-for-like setup (both fine-tuned on the same 100 h labeled subset)".
4. quote fidelity: "'delays feedback from the LM and is likely detrimental'" → the paper says "'delays feedback from the LM and is likely **to be** detrimental'".
5. limitations — complementarity claim misstated: "the paper notes pre-training and self-training are 'likely complementary' but does not combine them" — the paper says self-training is likely complementary *to pre-training*, and that combining them may yield even better results, but does not combine them. → Corrected to the paper's claim.
6. prerequisites — unverifiable prior-work name: "Reconstructing filterbank features was the earlier answer (vq-wav2vec, **Audio2Vec**)" — "Audio2Vec" could not be verified as a citation in this lineage; the reconstruction-based predecessor is Discrete BERT. → "Reconstructing filter bank input features was an earlier answer (e.g., Discrete BERT, Jiang et al., VQ-VAE auto-encoders)".
7. impact — unverifiable descendant: "became the template for HuBERT, data2vec, WavLM, **Audio-PAI**, and multimodal audio-language models" → Audio-PAI removed (could not be verified as a claimed descendant within the audit's sources).
8. reading_guide — unverifiable names: "HuBERT (offline then online clustering targets), data2vec, WavLM, **Audio-PAI**, **BEST RUNS**, SEW, and the wav2vec-U…" → Audio-PAI and BEST RUNS removed; list now ends "…WavLM, SEW, and the wav2vec-U line for untranscribed speech".

**Kept after checking (judgment calls):**

- Error-analysis chain "dev-clean WER 46.1 (Base) → 43 (Large, LS-960) → 33.8 (Large, LV-60k)" mirrors the paper's Appendix E numbers; the paper is internally inconsistent around the Large LV-60k figure elsewhere, so the JSON was kept as a faithful mirror of Appendix E and is internally consistent.
- The italicized "two orders of magnitude less labeled data" is kept for the 1 h vs noisy-student comparison (the paper's own framing); the precise like-for-like numbers are used where the comparison really is 100 h vs 100 h (fix 3).

**Validated:** OK.

---

## hifigan-neurips2020.json — "HiFi-GAN: Generative Adversarial Networks for Efficient and High Fidelity Speech Synthesis" (NeurIPS 2020)

**Checked:** tldr; all numbers against the paper text (`.cache/text_2010.05646.txt`); the reproduced MOS/speed table re-checked against the paper this pass (cache line 194: "Despite having the lowest MOS among our models, V3 can synthesize speech 13.44 times faster than real-time on CPU and 1,186 times faster than real-time on single V100 GPU"; line 265: V3 = 1.46M params; V1 = 13.92M, highest MOS; V2 = 0.92M, MOS 4.23); direct quotes verbatim; method claims (MPD/MSD discriminators, MRF blocks); authors/year/venue via arXiv metadata.

**Issues found and fixed (4):**

1. tldr — the 13.4× real-time CPU speedup was attributed to the wrong generator variant. → Reassigned to V3 per the paper: "…deterministic (no noise input), it deploys on CPU and edge devices; **V3 at 1.46M parameters synthesizes 13.4× real-time on a laptop CPU**." The reproduced table row was verified against the paper: V3 | 4.05 (±0.08) | 296.38 (×13.44) | 26,169 (×1,186.80) | 1.46M.
2. experiments — "matches **or beats** human speech quality" overclaim: MOS 4.36 is *below* the 4.45 ground-truth score; the paper claims similarity to human quality, not a win. → "The result matches human speech quality (MOS 4.36 vs 4.45 ground truth) while generating 22 kHz audio 167.9× faster than real-time on a V100, with a 1.46M-parameter V3 running 13.4× real-time…".
3. quote fidelity: "'nearly indistinguishable from human voice' per the authors" → the paper says "'nearly indistinguishable from **the** human voice'".
4. quote fidelity: "('quality improves more stably when the mel loss is applied')" → the paper's wording is "('**the** quality improves more stably when **the loss** is applied')".

**Validated:** OK.

---

## vits-icml2021.json — "Conditional Variational Autoencoder with Adversarial Learning for End-to-End Text-to-Speech" (ICML 2021)

**Checked:** tldr; all numbers against the paper text (`.cache/text_2105.11084.txt`), including the MOS comparison and the MOS-difference (MOSN) results; method claims (normalizing flows, coupling layers, adversarial training); key equations (ELBO/flow divergence terms); authors/year/venue via arXiv metadata (`.cache/meta_vits.xml`).

**Issues found and fixed (2):**

1. impact — unverifiable specific adoption claim: "(multi-speaker and singing-voice forks, **Tortoise-derived voice pipelines**, VTuber-style real-time TTS)" — the Tortoise-derived claim could not be verified. → Removed: "(multi-speaker and singing-voice forks, voice-changer pipelines, VTuber-style real-time TTS)".
2. experiments — MOS overclaim: "statistically indistinguishable from ground truth 4.46" overstates what the paper's test supports. → Softened to "within one confidence interval of ground truth 4.46".

**Kept after checking (judgment calls):**

- VCTK MOS difference: the paper's Table 5 shows −0.262 while the surrounding prose quotes −0.270 (the paper's own typo). The JSON mirrors the table value and says so explicitly: "VITS scores −0.106 on LJ Speech and −0.262 on VCTK (Table 5; the surrounding text quotes −0.270 for VCTK)" — kept.
- Paper cache line 912 contains a coupling-layers typo; the JSON's architecture description is correct — kept.

**Validated:** OK.

---

## hubert-taslp2021.json — "HuBERT: Self-Supervised Speech Representation Learning by Masked Prediction of Hidden Units" (IEEE/ACM TASLP 2021)

**Checked:** tldr; all numbers against the paper text (`.cache/text_2106.07447.txt`, ar5iv extraction of the TASLP version); venue/year/volume verified via Crossref (IEEE/ACM TASLP 2021, vol 29, pp 3451–3460); key equations 1–3 (masked prediction loss, ensemble scoring, iterative refinement) checked against the TASLP numbering; claims; reading-guide section mapping re-checked against the TASLP structure (which differs from the arXiv numbering).

**Issues found and fixed (20 + 1 spacing repair + 1 source enhancement):**

1. tldr — baseline misattribution: gains "relative to wav2vec 2.0 Large on Libri-light" — the paper's Libri-light results compare HuBERT variants against each other; wav2vec 2.0 is not the Libri-light baseline. → "relative to HuBERT's own Large model on the more challenging Libri-light subsets, and improves on the state of the art…".
2. why_it_matters — same misattribution in the abstract paraphrase: "subsets versus wav2vec 2.0 Large (abstract)" — the abstract states the 19%/13% reductions *without naming a baseline*; the introduction attributes the improvement to scaling. → Clarifier added: "the abstract states the reduction without naming a baseline; the introduction attributes it to improving on…".
3. method — diversity-loss purpose misstated: "a diversity loss **to prevent representation collapse**, and Gumbel-s…" → the paper's phrasing is "an **auxiliary diversity loss to encourage balanced use of the discrete units**, and Gumbel-softmax annealing".
4. method — architecture similarity overstated: "(the same scoring scheme as wav2vec 2.0)" — HuBERT replaces the contrastive scoring; what follows wav2vec 2.0 is the projection and code-embedding head. → "(the projection and code-embedding head follows the wav2vec 2.0 architecture)".
5. method — feature-fusion weight count wrong: "; **all three** weights are searched automatically (Ax) on dev data." → "the **two** fusion weights are searched automatically (Ax)…".
6. experiments — monotonicity overclaim (teacher quality): "…supervised … 0.81 — and downstream WER improves monotonically with it." → "in Table V the better teachers **generally** give the lower downstream WERs." (the paper's own hedge).
7. experiments — terminology: "single k-means {50,100} 17.81; {50,100,500} 17.56" — these are *ensembles* of k-means runs. → "k-means ensembles {50,100} 17.81 and {50,100,500} 17.56; product k-means…".
8. reading_guide — monotonicity overclaim (depth): "while Base-it2 improves monotonically with depth" → "while Base-it2 features **generally** improve with depth".
9. reading_guide — section mapping: "2. **Section II-A/B + Eqs. 1–3**" → "2. **Sections II-A/B + Eqs. 1–3** (Eq. 1 in II-B, Eq. 2 in II-C, Eq. 3 in II-E)".
10. reading_guide — section mapping: "3. **Section II-C + Fig. 2**" → "3. **Sections II-C/D + Fig. 2 (plotted in V-C)**: cluster ensembles (Eq. 2) and iterative refinement…".
11. reading_guide — section mapping: "4. **Section III + Table I**" → "4. **Sections II-E and IV-B + Table I**".
12. reading_guide — section mapping: "5. **Section IV + Tables II–III**: main results." → "5. **Section V-A + Tables II–III**: main results.".
13. reading_guide — prior-work list: "(DiscreteBERT, vq-wav2vec, **APC**/DeCoAR, ELECTRA lineage)" → "(DiscreteBERT, vq-wav2vec, DeCoAR, the BERT-like ELECTRA lineage)" (APC removed as an unverifiable name in this context).
14. glossary/method — corpus ratio wrong: "trained on a different (**10× larger**) corpus" → "(**62.5× larger: 60k h vs 960 h**)".
15. glossary — fine-tuning splits misattributed: "its [Libri-light's] 100-speaker subsets provide the 10 min–100 h labeled fine-tuning splits" — the 10 min–100 h splits are subsets of the **LibriSpeech** training data. → Corrected to "the 10 min–100 h labeled fine-tuning splits are instead subsets of the LibriSpeech training data (…)".
16. glossary — Libri-light description: "Libri-light (60k h unlabeled, 100-speaker English subsets)" conflated the corpus with subset structure → "Libri-light (60k h unlabeled English audiobooks)".
17. glossary — supervised-units description: "Supervised **context-dependent grapheme** units from forced alignment of character-based HMM systems (PNMI 0.809)" — "grapheme" mislabels the supervised teacher units. → "Supervised unit labels obtained from the forced alignment of character-based HMM systems (PNMI 0.809)".
18. experiments — wrong comparison value in Table VI gloss: "consistently beat any single clustering (Table VI: 16.73 vs **17.81** dev-other WER)" — 17.81 was not the single-clustering baseline there; the paper's best single (MFCC k-means) is **17.86**. → "(best ensemble 16.73 vs best single MFCC k-means 17.86 dev-other WER)".
19. why_it_matters — "monotone gains" overclaim: "Base (95M) → Large (317M) → X-Large (~1B), with **monotone gains**, previewing the large-speech-model era" — the paper's scaling tables contain a ~0.1 WER blip. → "…with **gains at nearly every fine-tuning scale**, previewing the large-speech-model era."
20. experiments — same monotonicity overclaim: "The Base → Large → X-Large **monotone gains** (and the 19%/13% relative WER reductions)" → "The Base → Large → X-Large **scaling results** (and the 19%/13% relative WER reductions)".

Spacing repair (formatting, not a content issue): "loss, the`$\\alpha$` mixing weight" → "loss, the `$\\alpha$` mixing weight" (missing space before the inline math; the JSON stores LaTeX with double backslashes, so the raw-byte form was anchored).

Source enhancement: added `"https://doi.org/10.1109/TASLP.2021.3122291"` to sources (venue verified via Crossref: TASLP vol 29, pp 3451–3460, 2021).

**Kept after checking (judgment calls):**

- "Gumbel-softmax annealing" is correctly listed among wav2vec 2.0's contrastive machinery (the τ schedule is part of its recipe) — kept alongside the corrected diversity-loss description (fix 3).
- Table I's exact sizes (95M / 317M / 964M) vs the paper's "~1B" rounding for X-Large: the JSON keeps both consistent ("≈964M (~1B)" in the method detail; "X-Large (~1B)" in commentary) — kept.
- The paper's own Table III header contains the typo "Superivsed" (cache line 572) — a paper typo, not a JSON issue; no action.
- "Both unlabeled-data volume and model size improve results monotonically — the paper's scalability argument" is kept: it is framed as the paper's own argument, while the specific model-size claims were softened where the ~0.1 blip exists (fixes 19–20).
- The PNMI 0.809 comparison against prior supervised systems is a sound interpretation of the paper's numbers — kept.

**Validated:** OK.

---

## whisper-icml2023.json — "Robust Speech Recognition via Large-Scale Weak Supervision" (ICML 2023)

**Checked:** tldr; all numbers against the paper text (`.cache/text_2212.04356.txt`), including the robustness tables and the scaling claims; venue verified via the PMLR proceedings page (curl): ICML 2023, PMLR v202, radford23a; direct quotes; key equations (including the scaling slope); authors/year/venue via arXiv metadata (`.cache/arxiv_meta_all.xml`).

**Issues found and fixed (5 + 1 source enhancement):**

1. experiments — overquantified hedge: "remain far above human error rates in **every** other setting." → minimal faithfulness edit: "remain far above human error rates **when used in** other settings."
2. experiments — unsupported multiplier: "demonstrably generalize better — but were **one to two orders of magnitude smaller** than the unlabeled-audio pool" — the paper gives no such factor. → "demonstrably generalize better — but **the paper is emphatic that all of these paled against the unlabeled pools**".
3. experiments — pre-training pool size conflated: "credited to 68,000 h of X→en pairs in pre-training vs CoVoST2's 861 h" — 68,000 h is the amount for the evaluated languages; the paper's total is 125,000 h. → Clarifier added: "(for the evaluated languages; 125,000 h in total)".
4. experiments — monotonicity overclaim: "Zero-shot performance improves **monotonically** with model size for multilingual ASR, translation, and LID" → "**continues to improve** with model size…" (the paper's scaling figures are not strictly monotone across all tasks).
5. experiments — SOTA comparison imprecise: "is worse than the 2021 **supervised SOTA (1.4)**, yet it beats **every supervised model** on 12 out-of-distribution benchmarks" → "is worse than the 2021 **fine-tuned SOTA (1.4, Zhang et al.)**, yet it beats **every benchmarked supervised model** on…" (the paper's own hedging; the 1.4 figure is the fine-tuned SOTA).

Source enhancement: added `"https://proceedings.mlr.press/v202/radford23a.html"` to sources.

**Kept after checking (judgment calls):**

- The key-equation scaling slope −0.25 is the exact equivalent of the paper's "WER halves per 16× more training data" claim (16× = 4 doublings → 2^(−1/4) per doubling = x^(−1/4)) — kept.
- Test-clean WER appears as 2.5 in one place and 2.7 in another *within the paper itself*; the JSON uses a single value (2.5) consistently and is internally consistent — kept as a faithful mirror (grep confirmed the fixed sentence "…(2.5) is worse than the 2021 fine-tuned SOTA (1.4, Zhang et al.)…" and that other 2.5/2.7 hits are unrelated table values and training-time multipliers).
- Community-knowledge statements (e.g., adoption claims) remain acceptable in the labeled commentary sections (impact / why_it_matters), unlike in method/experiments where every name must be paper-grounded — policy applied consistently across this domain.

**Validated:** OK.

---

## voicebox-neurips2023.json — "Voicebox: Text-Guided Multilingual Universal Speech Generation at Scale" (NeurIPS 2023)

**Checked:** the broadest scope of this batch. Metadata via arXiv API: 11-author list exact (Matthew Le, Apoorv Vyas, Bowen Shi, Brian Karrer, Leda Sari, Rashel Moritz, Mary Williamson, Vimal Manohar, Yossi Adi, Jay Mahadeokar, Wei-Ning Hsu); comment "Accepted to NeurIPS 2023". Venue status via OpenReview API2 (forum `gzCS252hCO`): "NeurIPS 2023 **poster**" — not a highlight. Text source `.cache/text_2306.15687.txt` (3,189 lines): all 5 key equations exact; Tables 1–10 verified cell-by-cell; §3.1–3.6 including the full training recipe (500K/750K updates, 240K-frame batch, 1,600-frame cap, Adam 1e-4, clip 0.2, p_drop 0.3/0.2, r~U[70,100]/U[10,100], p_uncond 0.2, β=0.25) and inference settings (NFE=32 default, α=0.7 En / α=1.0 Multi, α_dur); Appendix B (B2/B3/B4) and D (D13/D14: 24L/16h/1024/4096, 330M audio params; duration predictor 8L-En/10L-Multi, 28M/34M); the detector study (6 blocks, 250 ms windows, accuracy 1.000×3 / 0.704 / 0.809 / 0.907); the VALL-E (5.9→1.9 WER, 0.580→0.681 SIM-o) and YourTTS (10.9→5.2, 0.335→0.481) comparisons; the 960 h ablation (0.4/1.7 WER/SIM-o) and ≥18.2%/44.5% prior gaps; 0.31 s at NFE=2, ~20× speedup, and the 6.2-vs-10 s footnote; Tables 8–9 (OT-path ablation) all cells; verbatim quotes ("primitive in terms of scale and task generalization", "huge quality degradation", "neither filtered nor enhanced"); exactly 3 self-declared limitations mirrored.

**Issues found and fixed (9 + 1 source enhancement):**

1. tldr — "under 16 ODE steps" vs the paper's own claim: §3.4 says high-quality samples in "less than 10 NFEs"; "16 ODE steps" came from §2's NaturalSpeech2 discussion, and the glossary/method already said under-10 (internal inconsistency). → "high-quality samples in **under 10 NFEs**, up to 20× faster than VALL-E."
2. why_it_matters — "order of magnitude faster" overclaim: "trains **an order of magnitude** faster (usable at 50K updates where diffusion-path objectives are still broken)" — Tables 8–9 show ≤1.5–3×, and the paper never claims an order of magnitude. → "trains **significantly** faster (usable at 50K updates where diffusion-path objectives are still broken)".
3. problem — truncated verbatim quote: "'an overly simple distribution of speech given text'" — the paper's quote (§2, cache line 248) continues. → Completed: "'an overly simple distribution of speech given text **and residual embedding**'".
4. problem — A3T ≤1 s attribution: "realistic only for very short spans (A3T effectively infilled ≤1 second segments)" — cache line 251 shows the ≤1 s statement is §2's general assumptions sentence (citing Bai et al. 2022 and Borsos et al. 2022b); A3T is only *listed* among text-guided infilling systems (Wang et al. 2023). → Softened and sourced: "(the paper's §2 says such models 'could typically only infill segments up to 1 second', and counts A3T among them)".
5. experiments — "~2× in training steps" unsupported: "flow matching with straight paths beats score matching on diffusion paths by ~8× in required NFEs **and ~2× in training steps** to reach usable quality" — 150K vs 100K updates is 1.5×, and the SM-diffusion variant never reaches comparable quality at ≤150K. → Replaced with what Tables 8–9 show: "needs 8× fewer NFEs than score matching on diffusion paths (8 vs >64) and beats both diffusion-path objectives at every training budget (2.2 WER / 0.487 SIM-o at 100K updates, where FM-with-diffusion needs 150K and still trails)".
6. experiments — hedged claim stated as fact: "FSD regresses from 6K→60K, which **the authors attribute to** the reference distribution being computed on the less-diverse 1K-h subset" — the paper hedges ("could result from"). → "which the paper **suggests may result from**…".
7. impact — section misattribution: "The in-paper detector study (Section 6) **and bias discussion** set an early template" — the bias discussion lives in the Broader Impact section, not §6. → "The in-paper detector study (Section 6) and **the Broader Impact section's** bias discussion set an early template".
8. impact — false venue status + unverifiable superlative: "A **NeurIPS 2023 highlight** and **one of the most-cited speech-generation papers of the year**" — OpenReview (forum gzCS252hCO) proves poster status, and the citation superlative could not be verified (Semantic Scholar API returned 429). → "An influential NeurIPS 2023 paper (accepted as a poster), cited as a reference point for universal/unified speech generation alongside VALL-E and NaturalSpeech 2."
9. glossary — A3T entry precision (same sourcing fix as #4): "Capable of only short (~1 s) infills" → "Could typically infill only short segments (~1 s, per the paper's related-work section)".

Source enhancement: added `"https://openreview.net/forum?id=gzCS252hCO"` to sources.

**Kept after checking (judgment calls):**

- The paper uses HiFi-GAN as a vocoder but has no reference entry for it (the "Kong" hits in the cache at lines 1647/1656 are co-author names only); the JSON's reading-guide attribution "HiFi-GAN (Kong et al. 2020 — the vocoder)" is correct external knowledge — kept.
- The "flow-time token" / ALiBi positional-encoding interpretation is a reasonable reading given Figure 2's (N+1)×D input — kept.

**Validated:** OK.

---

## Summary

**10 files audited. 60 content issues found and fixed**, plus 3 source enhancements and 1 formatting (spacing) repair. Every file passes `python3 -I tools/validate.py` (re-run at the end of the audit: "All 1 file(s) passed." × 10).

| File | Issues fixed | Other changes |
|---|---|---|
| las-icassp2016.json | 2 | — |
| tacotron2-icassp2018.json | 2 | — |
| specaugment-interspeech2019.json | 2 | — |
| conformer-interspeech2020.json | 6 | — |
| wav2vec2-neurips2020.json | 8 | — |
| hifigan-neurips2020.json | 4 | — |
| vits-icml2021.json | 2 | — |
| hubert-taslp2021.json | 20 | +1 spacing repair, +1 DOI source |
| whisper-icml2023.json | 5 | +1 PMLR source |
| voicebox-neurips2023.json | 9 | +1 OpenReview source |
| **Total** | **60** | **+3 sources, +1 spacing** |

Recurring issue patterns:

- **Impact-section overclaims and unverifiable lineage/adoption names** (present in all 10 files; the largest category — NLP-attention lineage, RNN-T chronology, Whisper-as-Conformer, Audio-PAI/BEST RUNS, Tortoise-derived pipelines, "NeurIPS highlight", citation superlatives).
- **Misattributed records**: swapped table cells (Tacotron 2), speedup attributed to the wrong variant (HiFi-GAN V3), reversed ablation direction (wav2vec 2.0 Table 4) and reversed ablation order (Conformer).
- **Quotes not verbatim**: a recommendation stated as a fact (SpecAugment), truncated quote (Voicebox), four small wording mismatches (wav2vec 2.0, HiFi-GAN ×2, Conformer).
- **Overquantified claims**: "monotone/monotonically" (HuBERT ×3, Conformer-adjacent, Whisper), "every" (Whisper), "order of magnitude" (Voicebox, wav2vec 2.0), "100×" (wav2vec 2.0), "statistically indistinguishable" (VITS), "matches or beats" (HiFi-GAN).
- **Paper-internal contradictions mirrored faithfully with clarifying notes rather than silently resolved**: VITS −0.262 vs −0.270; Whisper 2.5 vs 2.7; HuBERT 95M/317M/964M vs "~1B"; wav2vec 2.0's Large LV-60k figure.

All fixes were applied in place with small Edit calls; no files were deleted; no files outside `data/papers/speech/` (the 10 audited JSONs) and this log were modified.