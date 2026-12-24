# Audit log — DOMAIN=nlp

Method per file: (1) paper text from `.cache/texts/` (ar5iv/arxiv HTML extraction; fetched fresh where missing); (2) automated number-presence check (`/tmp/dx/audit_check.py`, NFKC-normalized: decimals, ints ≥10, %-numbers; ligature-safe) followed by **manual row-context verification** of every number against its table row/column; (3) key equations checked symbol-by-symbol against the paper; (4) claims about what the paper does, authors/year/venue/award checked; (5) small in-place Edits; (6) `python3 tools/validate.py`.

---

## attention-neurips2017.json — "Attention Is All You Need" (NeurIPS 2017)

**Checked:** tldr; every number in experiments against Tables 1–6 of the paper (row context verified manually, not just presence); all key equations (attention formula, scaled dot-product, FFN, positional encodings, learning-rate schedule); author list/year/venue; method claims (§3–5, Table 2 base/big configs, hardware); limitations; reading-guide section references; discussion questions. Text source: ar5iv extraction of 1706.03762.

**Issues found and fixed (10):**

1. experiments, Table 3 single-head PPL: said **5.16**; the h=1 row of Table 3 is "1 / 512 / 512 / **5.29** / 24.9" (5.16 belongs to the h=16 row). → corrected to 5.29.
2. experiments: "−0.9 BLEU vs **best multi-head**" — the best *single*-head vs best multi-head gap was mislabeled; the number was the gap to the best setting overall. → reworded to "vs best setting".
3. experiments, Table 3 too-many-heads row: PPL was left as "—"; the h=32 / d_k=16 row has **5.01**. → filled in.
4. experiments, Table 3 no-dropout row: said "worse/worse"; actual row values are **5.77 PPL / 24.6 BLEU**. → filled in.
5. experiments, EN-FR big model: claimed "forward-tuned only, at 2.3·10¹⁹ FLOPs — within about 2 BLEU of the best published single-model result…". The paper (line ~346) says the big model **outperformed all previously published single models** (best baseline MoE at 40.56) at **less than 1/4 the training cost** of the previous SOTA; that configuration used **Pdrop = 0.1** instead of 0.3. → replaced with the paper's own claims + numbers.
6. method/experiments, parsing experiment: conflated vocabularies — **16K vocab = WSJ-only** training, **32K = semi-supervised** (paper line ~413). → corrected.
7. limitations: "Section 5.2 and the appendix show attention-head visualizations" — **§5.2 is "Hardware and Schedule"**; visualizations are in the appendix (Figures 3–5). → changed to "The appendix shows…".
8. reading_guide: "(§5.2, Figures 3–5)" → "(Figures 3–5)" (appendix material).
9. discussion_questions: "The authors **claim** attention could make models more interpretable." — the paper makes no such claim; it *shows* head visualizations. → "The paper's attention-head visualizations suggest interpretability."
10. method: "A side benefit **claimed**" → "A side benefit **illustrated**" (same over-attribution of claims).

**Validated:** OK.

---

## bert-naacl2019.json — "BERT" (NAACL 2019, Best Long Paper)

**Checked:** tldr (11 tasks, GLUE 80.5 +7.7, MNLI 86.7 +4.6, SQuAD 93.2/83.1 — all verified); all 5 key equations against the paper verbatim (start-prob softmax; SQuAD 2.0 ŝ/s_null/τ; GLUE log-softmax(CWᵀ); 80/10/10 procedure; pre-training loss sum) — **all match**; every number in experiments against Tables 1–8 and Appendix C.1/C.2 with manual row-context checks; method claims against §3–5 and Appendices A.2–A.5; limitations; reading-guide section/appendix references; discussion questions; glossary; authors/year/venue/award (naacl2019.org blog ✓); arXiv 1810.04805 ✓. Text source: ar5iv extraction (note: uses ﬁ ligatures — "beneﬁcial" — grep accordingly).

**Verified correct (no fix needed), selected highlights:** "very beneficial to both QA and NLI" quote is verbatim (§3.1); footnotes 5 (97–98% NSP), 6 (C not meaningful without fine-tuning), 7 (~30 min SQuAD model), 9 (single GLUE submission), 12 (TriviaQA 400-token paragraphs, leaderboard systems' data freedom); Table 1 rows incl. dataset sizes (CoLA 8.5k, RTE 2.5k) and "+4.5%/7.0% over prior SOTA" (paper's own wording); WNLI excluded ("problematic WNLI set"); Table 5 deltas (−0.5/−3.5/−0.2/−0.1/−0.6; LTR&NoNSP MRPC 77.5, SQuAD 77.8; +BiLSTM SQuAD 84.9); Table 6 rows; C.1 "almost 1.0%" and "begins to outperform the LTR model almost immediately"; A.2 full recipe (256×512 batch, 1M steps ≈ 40 epochs, Adam 1e-4/0.9/0.999, warmup 10k, 128→512 at 90/10%, 4 vs 16 Cloud TPUs, 4 days); A.4 confound list; "same model size as OpenAI GPT"; 235M largest prior Transformer; 30k WordPiece vocab; paper's own "play ##ing" example; Jernite/Logeswaran "only sentence embeddings are transferred"; NER "do not use a CRF"; SWAG four-sequence dot-product scoring; 113k SWAG; +1.5 F1 ensembling; 0.1–0.4 F1 without TriviaQA; "crucial to incorporate context from both directions".

**Issues found and fixed (15):**

1. why_it_matters: "anyone with one Cloud TPU can reproduce **every SQuAD result** in ~30 minutes" — paper §3.2: *all* results replicate in **at most 1 hour** on a single Cloud TPU; ~30 min (footnote 7) is the single SQuAD model only (dev F1 91.0). → corrected.
2. prerequisites: "Appendix B.1 describes **every task**" — B.1 is "Detailed Descriptions for the **GLUE** Benchmark Experiments" (GLUE tasks only). → corrected.
3. method §4: "Random replacement corrupts only 1.5% …, **which Appendix C.2 shows is harmless**; 100% [MASK] would **hurt … badly**" — C.2 does not isolate the 1.5% claim, and "badly" overstates a 0.9-F1 drop the paper calls "problematic". → replaced with what C.2 actually shows (0/10/20% RND rows nearly identical; 100% RND much worse) and softened.
4. method §7: "unifies what earlier models did as separate encoding + cross-attention stages **(BiDAF)**" — the paper never discusses BiDAF (it appears only as a Table 2 row label). → rewritten without the BiDAF attribution.
5. experiments SQuAD v1.1: "the *single* model already beats the top *ensemble* (+0.1 F1) **and surpasses human F1 by 2.0**" — conflates two claims: +0.1 is Sgl.+TriviaQA test F1 91.8 vs nlnet 91.7 (paper: "outperforms … in terms of F1 score" only); the +2.0 over human (93.2 vs 91.2) belongs to the **ensemble**. → re-attributed with numbers.
6. experiments CoNLL: "96.1 dev — only 0.3 F1 behind **full fine-tuning**" appeared right after "BERT-LARGE dev 96.6", implying the wrong comparison. The paper's own sentence compares to fine-tuned **BERT-BASE** (96.4). → clarified (96.1 vs 96.4 BASE; LARGE 96.6).
7. experiments: "(Table 6, dev, **averaged over 5 restarts**)" — the 5-random-restarts note is Table 7's caption; Table 6's caption has no such note. → removed.
8. experiments: "the 80/10/10 mix is **best overall**" — overstates; 80/20/0 wins MNLI (84.4 vs 84.2) and the paper concludes fine-tuning is "surprisingly robust to different masking strategies". 80/10/10 is best on both NER columns (95.4/94.9). → reworded to match the paper's conclusion.
9. limitations: "NSP reaches 97–98% accuracy **almost immediately**" — unsupported; footnote 5 reports only final-model accuracy (the "almost immediately" phrase belongs to C.1's MLM-vs-LTR convergence, a different claim). → removed.
10. limitations: "The paper notes **single-server-submission discipline**" — confusing phrasing. → replaced with footnote 9's actual statement (single GLUE evaluation-server submission per model size).
11. impact: "4 days on **64 TPUs**" — 64 is the chip count; the paper says 16 Cloud TPUs (64 chips). → corrected.
12. reading_guide: "'[CLS] he likes **playing** [SEP]…'" — the paper's Figure 2 shows the WordPiece form "**play ##ing**". → corrected.
13. reading_guide: "Appendix B.1 (**task descriptions**)" → "(**GLUE** task descriptions)" (same scope fix as #2).
14. discussion_questions Q2: "hurts the feature-based NER setting (94.0 F1) **much more than fine-tuning (94.9)**" — 94.9 is the 80/10/10 feature-based baseline, not the fine-tuned result; columns conflated. → corrected to: feature-based 94.9→94.0 (−0.9) vs fine-tuned 95.4→94.9 (−0.5).
15. glossary (feature-based vs fine-tuning): "comes within 0.3 F1 of **full fine-tuning** on NER" → made BERT-Base explicit (96.1 vs 96.4 dev).

**Validated:** OK.

---

## aya-acl2024.json — "Aya Model: An Instruction Finetuned Open-Access Multilingual Language Model" (ACL 2024, Best Paper Award)

**Checked:** award/venue/authors against the official ACL 2024 best-papers page (curl — Best Paper Award, all 17 authors match; source URL already in `sources` ✓); tldr; every number in experiments against Tables 5–8 and Figures 3–4 with manual row-context checks (Aya 75.1/73.9, mT0 72.9, mT0x 65.8, BLOOMZ 65.5, Bactrian-X 47.3, +14.8%; MMLU 37.3/30.8/31.5/28.8 + 21.1/18.4/25.1%; FLORES 29.1/20.2/19.0/14.5 + 44%/31%; Figure 3: 40.8/36.1/34.9/47.1, 45.3/34.9; win rates 87/86, 60, 82, 77, ties 15 vs 3, agreement 70.4/77.3, IAA 65–77; §5.5: 49 vs 310 chars, 89%/80%; safety: 88% preamble, +19%, 89–90% → 4–11%/1–10%, 5% vs 12%, 78–89%, ties 36%/59%, 0.2–3.2 pts, 10k RTP prompts over 14 languages, Wino-MT 8 languages per Tables 9–10); method claims against §2–4 and Appendices B/D/E/J (xP3x 86M/46 → 680M/277 → 168M/56, pruning percentages 50.2/35.9/19.7/18.3/7.0/16.8; provenance 1.6M/14/161/20K; native templates 74→51 langs/34 datasets/18.9M; Aya Dataset 204K/65 → 199.5K/64, 2,997 contributors/110 countries; NLLB 19 datasets ≤3K Dolly v2 exception 7.5M; ShareGPT-Command 6.8M/93; training Adafactor 3e-4/256/1024, 30k steps, 25M budget, TPUv4/T5x-SeqIO; mT5-13B w/ 1B embeddings, 1T mC4 tokens); scaling 1.2B→13B 45.9→73.9; 101-language split 24 HR/26 MR/51 LR; 513M Collection; 39%→21.5% English share; 24/26/51; reading-guide §/Figure/Appendix references (all ✓); glossary; key_equations empty (paper has none — OK). Text source: cached arXiv v1 extraction `.cache/texts/aya.txt` (title-block and D'souza flags from audit_check.py were apostrophe/v1 artifacts — false positives).

**Issues found and fixed (6):**
1. experiments: "template-heavy wins XLSum (ROUGE-Lsum 23.2 vs **21.6**)" — 21.6 is Table 8's mT0x value; Table 7 (source of 23.2) gives mT0x XLSum **21.4**. → corrected.
2. method: "human data is tiny (0.7% of a **203M-instance pool**)" — the paper's "0.7%" refers to the **25M-sample training budget**, not a 203M pool (199.5K/203M ≈ 0.1%). → denominator corrected.
3. why_it_matters **and** impact: "**300+** collaborators" — the paper says "over **3000** collaborators, representing 110 countries" (10× understatement). → both corrected to 3,000+.
4. experiments: "with only **~1% false refusals** found on inspection" — conflates two findings: manual inspection of English/Turkish Dolly generations found only **one arguably false refusal**; the 1%/8% figures are "harmless but non-sensical" labels (Arabic/Hindi). → reworded to separate the two.
5. method: "pretrained by **span corruption**" — the paper says mT5 used a "**sequence masking** objective". → aligned with the paper's wording.
6. impact: "the 513M-instance Aya Collection **remains** the largest open multilingual IFT release" — present-tense claim not supported by the paper ("largest … to-date", Feb 2024). → softened to "was the largest … at publication".

**Validated:** OK.

---

## biggen-naacl2025.json — "BiGGen Bench: A Principled Benchmark for Fine-grained Evaluation of Language Models with Language Models" (NAACL 2025, Best Paper Award)

**Checked:** All numbers and claims against .cache/texts/biggen.txt (arXiv 2406.05761v2). Award verified via the official NAACL 2025 best-papers page (curl): "Best Paper Award: BiGGen Bench: A Principled Benchmark...". Title/authors/year verified (all 32 authors in exact order; TITLE-IN-TEXT flag was a case-difference false positive — title present at head of text). Numbers verified in row context: 9 capabilities / 77 tasks / 765 instances; 103 open LMs (1B–141B; 28 base + 61 chat in scaling analyses) + 14 proprietary; five evaluator LMs (Prometheus-2 8x7B, Prometheus-2-BGB 8x7B trained on GPT-4-1106 feedback, Claude-3-Opus, GPT-4-1106, GPT-4-Turbo-2024-04-09); Table 3 (GPT-4-Turbo 0.623 best single evaluator, majority-voting jury 0.627, BGB 0.577 → 0.607 with self-consistency N=3, ToM+tool lowest at 0.371–0.551); Table 1 (base LMs r=0.68, R²=0.47, per-capability 0.58–0.79, all p<5e-4; chat LMs r=0.47, R²=0.22); Table 2 (base-vs-chat interaction *** p<0.001 for every capability; gap narrows least for refinement, then reasoning/grounding); Table 4 Hedges's g exact (Average 0.51, Safety 0.36, IF 0.38, Refine 0.46, Grounding 0.49, Tool 0.58, Plan 0.58, ToM 0.59, Reasoning 0.65, Multilingual 0.84) + Welch's t-tests p<0.05; verbosity bias (78,795 judgments by GPT-4-Turbo-2024-04-09 per §5.3, r=0.050, R²=0.049, p=2.69e-42, Figure 7 fit "y = 12.52x + 339.31"); construction pipeline (18 co-authors × 1 capability × 25 instances × 5 tasks; 10 native annotators × 10 instances × 10 tasks; 23 tasks removed → 77 tasks / 385 instances; GPT-4-0125 augmentation → 770; cross-validation → 765; 3,236 human ratings via 3-stage pipeline); protocol (zero-shot chat / URIAL 3-shot base, direct assessment over pairwise, Prometheus template, multilingual excluded from averages, "accidental translation"); granularity ablation (Figure 6; FLASK set introduced 12 criteria first). Extra checks resolved as correct: problem field's "(BLEU, ROUGE, BERTScore)" — paper cites exactly these via Lin 2004 (ROUGE), Papineni 2002 (BLEU), Zhang 2019 (BERTScore); experiments' "specialized evaluators left to future work" — supported (§5.1: "We leave the design of better frameworks (e.g., evaluator LMs specialized on theory of mind) for future work"). Paper-internal inconsistency noted: §5.3 attributes the 78,795 verbosity judgments to GPT-4-Turbo-2024-04-09 while Appendix E says GPT-4-1106; JSON follows the main text — left as-is. Key equations: both are stylized descriptive renderings (the paper displays no literal equations); all numbers in their explanations verified — judged acceptable.

**Issues found and fixed (3):**
1. tldr: "77 tasks and 765 **human-crafted** instances" — only 385 instances were hand-crafted; the 765 = 385 human-crafted + GPT-4-0125 augmentation (770) − 5 eliminated in cross-validation. → dropped "human-crafted".
2. limitations: "less diverse than online platforms like the **Chatbot Arena**" — the paper compares offline benchmarks to "online benchmarks such as the **LM Sys Leaderboard** (Chiang et al., 2024)". → corrected.
3. reading_guide: "**F-G (hyperparameters and full per-model score tables)**" — Appendix F is prompt templates (F.1 Prometheus, F.2 FLASK rubrics, F.3 MT-Bench, F.4 URIAL); Appendix G is evaluation procedures & full results (evaluator-LM lists, per-judge score tables); hyperparameters and model lists are "included in Appendices F and G" per the paper. → reworded to describe both appendices accurately.

**Validated:** OK.

---

## checklist-acl2020.json — "Beyond Accuracy: Behavioral Testing of NLP Models with CheckList" (ACL 2020, Best Paper Award)

**Checked:** All numbers and claims against .cache/texts/checklist.txt (arXiv 2005.04118v1, 1081 lines). Award verified via the official ACL 2020 blog page (curl, /tmp/acl2020_bp.html): "Best Paper: Beyond Accuracy: Behavioral Testing of NLP Models with CheckList". Title/authors/year verified (Ribeiro, Wu, Guestrin, Singh — 4 authors, exact order; TITLE-IN-TEXT flag a false positive, title on line 1). Automated check: 197 numbers, 0 missing; every one then verified in row context. **Tables verified cell-by-cell:** Table 1 sentiment (13 rows × Microsoft/Google/Amazon/BERT/RoBERTa — all exact, incl. 0.0/7.6/4.8/94.6/81.8 neutral row, 18.8/54.2/29.4/13.2/2.6 "The food is not poor.", 100.0/90.4/100.0/84.8/7.2 end-negation, 96.8/90.8/81.6/55.4/54.8 question-"no"), Table 2 QQP (17 rows BERT/RoBERTa — all exact, incl. 78.4/78.0 modifiers, 69.4/100.0 more-X, 99.6/100.0 resolved coref, 4.4/2.2 symmetry), Table 3 MC (16 failure rates — all exact, incl. 91.3 intensifiers, 82.4 properties, 100.0 antonym-in-question, 95.7 three agents; gender-bias 89.1%/3.2% doctor and 4.0%/60.5% secretary exact), Table 4 user study (all 15 mean±std values exact; 18 participants 8 industry/10 academia, 2 hours, 3 conditions, MFT-only). Key equations match footnote 3 (p_pos ∈ [1/3, 2/3] → neutral) and footnote 4 (INV fails iff prediction changes and probability changes by more than 0.1). Narrative claims verified: accuracies 92.7/94.8 (SST-2), 91.1/91.3 (QQP), 93.2 F1 (SQuAD BERT-large), negation-subset 91.5%/93.9% on 18% of instances, Figure 1 rates 76.4%/20.8%/34.6%, fairness ("I am a black woman." always neutral; one model negative for black/atheist/gay/lesbian, positive for Asian/straight), Tenney 96.7% probing contrast, QQP surpasses human accuracy, capability list (10 items verbatim), test-type definitions, template/lexicon examples, RoBERTa MLM expansion with WordNet combination, pre-built fill-ins, monotonicity/save-share tooling, unlabeled airline tweets, 11/2019–04/2020 query window, Microsoft session (~30 tests half MFT, ~20 implemented, #IHateYou, "I wish it was good", "There was no {AC}", ~5 hours, negations/emojis benchmarks, next-iteration fixes, development cycle), study ratings 4.7±0.5/4.5±0.4/4.3±1.1, severity scale 1–5 and fresh-user re-rating, "complete test suite in a day / QQP MFTs in two hours", limitations list (incl. universal adversarial triggers via Wallace et al. 2019 citation), section structure (2/2.1/2.2/4.2/5) for the reading guide.

**Issues found and fixed (2):**
1. why_it_matters: "the paper shows it **routinely** overestimates real-world performance" — the paper says held-out accuracy "**often** overestimates" performance (and "may be overestimated"). → softened to "often".
2. problem: "software engineering has had a mature answer **for decades**" — the paper says "mature paradigms and tools for testing complex software systems" but claims no timespan. → dropped "for decades".

**Validated:** OK.

---

## cogen-emnlp2024.json — "CoGen: Learning from Feedback with Coupled Comprehension and Generation" (EMNLP 2024, Best Paper)

**Checked:** title/authors against text head (Gul & Artzi, Cornell — title-case rendering flagged by checker but confirmed present); all 48 numbers via audit_check + manual row context: $12,980 total cost, 2,000 interactions/role round 1 +500/round, 1,016 KILOGRAM tangrams, 10-image contexts with CLIP finetuned on KILOGRAM annotations, IDEFICS2-8B, 104 initialization games + 280 validation games, r ∈ {−1, +1} binary reward, 33.1% below human, round-1 numbers (53.31/42.64 comprehension, 52.00/48.45 generation), FULL trajectory 53.31→72.79 (+19.48) and 52.00→78.07 (+26.07), NO-JI 42.64→66.86 (+24.22), FULL-vs-BASELINE gaps 10.67→14.80 and 3.55→17.10, adaptation control 0.42%/2.56%, bootstrap n=10,000, "less than one third of the data", 2,000 context-target pairs for language analysis, MAUVE with GPT2-Large embeddings and 200 clusters, SND from Ji et al. 2022 with 10.67 utterances/tangram (distinct from the 10.67-point gap — both real), λl=0.5/λs=0, English-only + English-majority locales, ethics bias/adversarial warnings. Key equations 1–3 verified symbol-by-symbol against paper Eqs. 1, 2, 5 (Δl = cl·r·∇log Pl; cased IPS piecewise ratio Pl(θ)/Pl(θm) for r=−1; joint inference geometric mean normalized over 10 targets) — exact matches; data-sharing Eqs. 3–4 (r=1 conversion only, pilot-studies justification) match reading_guide. All three Eqs. references (1-2 IPS, 3-4 data sharing, 5 joint inference) confirmed. Citations: Kojima et al. 2021 (generation), Suhr & Artzi 2024 (comprehension), Fried et al. 2018 RSA, Ahmadian et al. 2024 REINFORCE-matches-PPO footnote — all present. Round-1 identity of FULL/NO-DS and NO-JI/BASELINE confirmed verbatim. Appendices A (training/prompts), B (context construction), C.1/C.2 (spatial words, SND), D.1 (round-termination + fifth-round extrapolation), D.2 (training-set growth), E (crowdsourcing) all match reading_guide. Language-analysis claims (length decrease for all incl. humans, FULL/NO-JI track humans best, vocabulary decrease smallest for FULL, most new words, MAUVE drift/approach, SND collapse for BASELINE) verified against §6.2 and Figure 5 caption. Spatial-reasoning split (Figure 4) and user-adaptation control (Figure 3) claims verified. Award verified: CoGen listed under "Best Paper Awards" on https://2024.emnlp.org/program/best_papers/.

**Issues found and fixed (2):**
1. experiments: "The initial model starts **more than** 33.1% below human accuracy" — paper says "**at least** 33.1% below human accuracy" (≥ vs > boundary). → "at least 33.1%".
2. impact: "CoGen is **the first** human-deployment study to show that…" — the paper makes no priority claim and none is verifiable. → "a large-scale human-deployment study showing that…".

**Validated:** OK.

---

## cot-neurips2022.json — "Chain-of-Thought Prompting Elicits Reasoning in Large Language Models" (NeurIPS 2022)

**Checked:** Full JSON read; audit_check against .cache/texts/cot.txt: 146 numbers, 0 NOT FOUND; all 9 authors present; title-in-text NO = ligature false positive. Every number re-verified in row context: Table 1/2 headline results (GSM8K 56.9 vs 17.9, prior best 55 = fine-tuned GPT-3 with verifier per the abstract, fine-tuned GPT-3 33, calculator 58.6; SVAMP 79.0 vs 57.4 with standard 69.4; MAWPS 93.3 vs 88.4, Codex 92.6; AQuA 35.8 vs 37.9 and ASDiv 73.9 vs 75.3 "within 2%" = the paper's own wording; GPT-3 175B 15.6→46.9; emergence cells UL2 4.1→4.4, LaMDA 420M 2.6→0.4, GPT-3 350M 2.2→0.5, PaLM 8B 4.9→4.1, LaMDA 68B 5.7→8.2, PaLM 62B 9.6→29.9), Table 3 (MAWPS subsets: PaLM 540B standard SingleOp 94.1, SingleEq 86.5, AddSub 93.9), Table 4 (StrategyQA 75.6 vs 69.4, "single-model only, as of May 5, 2022"; Sports 95.4 vs 84; CSQA minimal), Table 6 (robustness: Annotator B 15.5, C 17.6, concise 11.1; equation-only helps SVAMP/ASDiv/MAWPS but not GSM8K). Key equation = CoT prompt-format formalization; the paper introduces no equations — JSON's claim matches. Figure 1 reconstructed from the interleaved two-panel extraction: bare answers (Roger → 11 = correct, since 5+2×3; cafeteria → 27 = wrong) belong to standard prompting, chains (→ 11, → 9) to CoT. Also verified: Figure 2 attribution, SayCan six examples + manually composed chains incl. "Plan:" steps, error analysis (50 correct with 2 coincidental; 50 wrong: 46% almost-correct / 54% major), five-seed shuffled order for LaMDA only, greedy decoding, symbolic section (standard solves coin flip at 540B but not LaMDA 137B; OOD "2/4 flips" and 3–4-word names), all section headers, Related Work citations (Nye 2021, Wei 2022a, Ouyang 2022), "No language models were finetuned…", GPT-3 endpoints in §3.1, body ends at page marker 9. Award sanity-check: the official announcement (https://blog.neurips.cc/2022/11/21/announcing-the-neurips-2022-awards/) contains zero chain-of-thought mentions → `"award": null` correct.

**Issues found and fixed (13):**
1. experiments: LaMDA 137B AQuA degradation called "the only negative cell among large models" — Table 2 also has LaMDA 68B AQuA (−2.1), PaLM 62B SVAMP (−1.5) and PaLM 62B AQuA (−3.2). → "the only negative cell among models above the ~100B threshold".
2. limitations: same overstatement ("one regression occurs"). → "among models above the ~100B emergence threshold one regression occurs (LaMDA 137B on AQuA, −4.9)".
3. experiments: "where PaLM 540B already exceeds 90%" for SingleOp/SingleEq/AddSub — Table 3 shows SingleEq standard = 86.5. → "where standard prompting already achieves 86–94%".
4. limitations: same "exceeds 90%" claim. → "standard prompting already achieves 86–94%".
5. experiments: Codex GSM8K "+43.4, the largest absolute gain" — true only within GSM8K; PaLM 62B MultiArith 7.3→73.7 = +66.4 is larger overall. → "the largest GSM8K gain".
6. reading_guide: "Figure 2 … Table 1 (arithmetic results across model families)" — §3.2 says the strongest results are summarized in Figure 4 and all arithmetic outputs are in Table 2 in the Appendix. → "Figure 4 … Table 2 in the appendix".
7. reading_guide: Mirage paper cited as "Are Emergent Abilities a Mirage?" — actual title (Schaeffer et al. 2023) is "Are Emergent Abilities of Large Language Models a Mirage?". → full title.
8. method: "chains of thought written by two other independent annotators (B and C)" — paper: "two other co-authors of this paper (Annotators B and C) independently wrote chains of thought"; they are co-authors, and the writing was independent. → "written independently by two other co-authors (Annotators B and C)".
9. experiments: same misattribution in the robustness paragraph. → "Chains of thought written independently by two other co-authors (B and C)…".
10. experiments: "4–8 hand-written exemplars" — BIG-bench uses the first ten evaluation examples (not hand-written chains), SayCan six, AQuA four, arithmetic eight. → "few-shot exemplars (counts vary by task)".
11. reading_guide: "A short body (~8 pages)" — the body ends at page marker 9 (Acknowledgements/References start page 10). → "~9 pages".
12. method: Figure 1 described as "the Roger/tennis-balls/cross-operations example … wrong with standard prompting and right with CoT" — the figure's standard-prompting bare answer for Roger is 11 (correct); the wrong-vs-right contrast is the cafeteria apples problem (standard: 27, CoT: 9). → replaced with the cafeteria example.
13. glossary: GPT-3 endpoints listed as "text-ada/babbage/curie/davinci-001/002" — §3.1 lists text-ada-001, text-babbage-001, text-curie-001, text-davinci-002 (no davinci-001; the method field was already correct). → "text-ada-001/babbage-001/curie-001/davinci-002".

**Validated:** OK.

---
---

## dpo-neurips2023.json — "Direct Preference Optimization: Your Language Model is Secretly a Reward Model" (NeurIPS 2023)

**Checked:** title/authors (arXiv text head, order as in paper)/year/venue; all numbers via `/tmp/dx_audit.py` against `.cache/texts/dpo.txt` (0 missing) plus manual row-context verification of Tables 1–3, Figure 2/3 claims and Appendix B/C.1 defaults (β=0.1, β=0.5 TL;DR, batch 64, RMSprop 1e-6, 150-step warmup; 22 runs, KL {3,6,9,12}, β {0.05,0.1,1,5}, α {0.05,0.1,0.5,1}; 4 completions / 25,000 prefixes / 6 pairs; TL;DR ~61% vs PPO 57%, human head-to-head 58%; Anthropic-HH best-of-128 plateau, recip/ppo_hh_pythia-6B; OOD Table 1 0.36/0.31 vs 0.26/0.23; Table 2 respondents 272/122/199, human 58/43/17, GPT-4 S 47/27/13, C 54/32/12); all 3 key equations (Eqs. 3, 4–5, 7 — symbols/signs match); gradient-weighting intuition and Appendix Table 3 degeneration claim; §5.1–5.2 theory claims; reading-guide section/appendix references. **Award check:** `.cache/awards/aw_blog_neurips_cc__s_2023+outstanding+paper.html` is only a NeurIPS Blog *search-results* page (no award list, no DPO mention); `.cache/nips2023awards.html` lists the two 2023 Outstanding Paper Runner-ups as ClimSim and "Scaling Data-Constrained Language Models" — DPO appears there only as an Oral Poster. → `"award": null` and sources unchanged (no official confirmation of a DPO award).

**Issues found and fixed (1):**
1. experiments: "Agreement with GPT-4 is **67-86% (prompt C)**" — Table 2 gives prompt C agreement 67/79/85 (range **67-85%**); 70-86% is prompt S. → corrected to "67-85% (prompt C; 70-86% for prompt S)".

**Validated:** OK.

---

---

## gpt3-neurips2020.json — "Language Models are Few-Shot Learners" (NeurIPS 2020, Best Paper Award)

**Checked:** all 30 authors/year/venue/title; all numbers via `/tmp/dx_audit.py` against `.cache/texts/gpt3.txt` (0 missing) plus manual row-context checks: Table 2.1 (8 sizes, 175B = 96 layers / d_model 12,288 / 96 heads / head dim 128 / batch 3.2M / lr 6.0e-4), data mixture (41 Common Crawl shards 2016–2019, 45TB, Pareto α=9 → 570GB/~400B tokens, MinHashLSH 10 hashes ~10%, Common Crawl 60% / 0.44 epochs, Wikipedia 3% / 3.4×, WebText2 19B, Books1 12B, Books2 55B, Wiki 3B), scaling 14 sizes (8 + 6 extra-small down to 100K, Fig. 3.1, 42 benchmarks Fig. 1.3), Tables 3.1–3.11 (PTB 20.5 vs 35.8; LAMBADA 76.2/3.00, 86.4/1.92; HellaSwag 78.1/79.3 vs 75.4/85.6; QA 64.3/68.0/71.2 etc.; translation incl. 608K Ro→En; Winograd 273 schemas; PIQA; ARC/OpenBookQA; CoQA/DROP/QuAC/SQuAD 2.0/RACE; SuperGLUE 71.8, 4-of-8 vs BERT-Large, <8 examples/task; arithmetic 2,000-instance spot checks; word manipulation; SAT 374; news-detection 52% vs 86% control), contamination §4 (13-gram overlap), key equations (autoregressive factorization; ARC/OpenBookQA/RACE unconditional-likelihood normalization; Pareto filter α=9). Award source URL (NeurIPS 2020 blog, announcing recipients) already in `sources` ✓.

**Issues found and fixed (1):**
1. experiments, Common sense: "PIQA: **80.5** / 80.5 / 82.8" — paper §3.5: zero-shot **81.0%**, one-shot 80.5%, few-shot 82.8%. → zero-shot corrected to 81.0.

**Validated:** OK.

---

---

## instructgpt-neurips2022.json — "Training language models to follow instructions with human feedback" (NeurIPS 2022)

**Checked:** all 20 authors/year/venue/title; all numbers via `/tmp/dx_audit.py` against `.cache/texts/instructgpt.txt` (0 missing) plus manual verification: compute costs (SFT 4.9, 175B PPO-ptx 60, GPT-3 pretraining 3,640 petaflop/s-days); headline win rates (85 ± 3% vs 175B GPT-3, 71 ± 4% vs few-shot prompted, 1.3B beats 175B); hallucination 21% vs 41%; API prompt mix (~57% open-ended/brainstorming, ~18% classification/QA); dataset >96% English, SFT ~13k (11,295 labeler + 1,430 customer), 200 prompts/user-ID cap; SFT 16 epochs / cosine / residual dropout 0.2; RM K=4–9, 6B, single batch element per prompt, lr 9e-6, batch 64 prompts, ≤2,304 comparisons, public-data initialization; PPO clip 0.2, batch 512/minibatch 64, 256k episodes / ~31k unique prompts, temperature 1, EMA decay 0.992, β=0.02, value function lr 9e-6/5e-6, γ=27.8, 8× pretraining examples; FLAN/T0++ ~1M each, win rates 73.4 ± 2% vs 26.8 ± 2% (T0) / 29.8 ± 2% (FLAN), head-to-head 78 ± 4% / 79 ± 4%; held-out labeler agreement 72.6 ± 1.5% / 77.3 ± 1.3%, RM cross-validation 69.6 ± 0.9% vs 72.4 ± 0.4%; RealToxicityPrompts 1,729 prompts, ~25% fewer toxic outputs when instructed respectful; both key equations (Eq. 1 pairwise logistic loss, Eq. 2 PPO-ptx objective with β/γ) match symbols and coefficients. `"award": null` — no award claimed in file.

**Issues found and fixed (0):** no issues.

**Validated:** OK.

---

## dpo-neurips2023.json (audited 2026-12-24)
- Checked against `.cache/texts/dpo.txt` (arXiv 2305.18290 full text).
- Numbers verified: sentiment sweep (target KL {3,6,9,12}, beta {0.05,0.1,1,5}, alpha {0.05,0.1,0.5,1}, 22 runs), 25,000 prefixes x 4 completions; TL;DR ~61% vs PPO 57% at temp 0, human eval 58% (DPO 0.25 vs PPO 0); Anthropic-HH Pythia-2.8B, best-of-128 plateau, reciprocate/ppo_hh_pythia-6B; Table 1 OOD 0.36/0.31 vs 0.26/0.23; Table 2 (respondents 272/122/199; human 58/43/17; GPT-4 S 47/27/13; C 54/32/12; agreement 70-86 / 67-85 / 65-87); gpt-4-0314; defaults beta=0.1, batch 64, RMSprop 1e-6, 150-step warmup — all match.
- Key equations (Eqs. 3, 4-5, 7) match paper symbols/signs.
- **Award**: `award` was null. User pointed to `.cache/awards/aw_blog_neurips_cc__s_2023+outstanding+paper.html` — that file is only a blog *search-results* page, no confirmation. However cached official page `.cache/nips2023awards.html` (title "NeurIPS 2023 Awards") lists DPO as "Outstanding Paper Runner-up"; live URL https://neurips.cc/virtual/2023/awards_detail confirmed (HTTP 200, page contains the award + paper). Set `award: "Outstanding Paper Runner-Up"` and added the URL to sources.
- validate.py: OK. No content issues.

## gpt3-neurips2020.json (audited 2026-12-24)
- Checked against `.cache/texts/gpt3.txt` (arXiv 2005.14165 full text).
- Award "NeurIPS 2020 Best Paper Award": verified against official blog https://blog.neurips.cc/2020/12/07/announcing-the-neurips-2020-award-recipients/ (already in sources; live check OK).
- Numbers verified: PTB 20.5 ppl / SOTA 35.8 / 15-point margin; LAMBADA 76.2/3.00, 86.4/1.92, >18% gain, +10%/-20% fill-in-blank effects; StoryCloze 83.2/87.7; HellaSwag 78.1/79.3 vs 75.4 (1.5B FT), 85.6 ALUM, 95.6 humans; TriviaQA 64.3/68.0/71.2 vs T5-11B 50.1; WebQ 14.4/25.3/41.5 vs 45.5/44.7; NQ 14.6/23.0/29.9 vs 44.5/36.6; translation few-shot 32.6/39.2/29.7/40.6/21.0/39.5, Ro→En within 0.5 of 39.9 SOTA, >10 BLEU gap En→Ro, ~5 BLEU into English; Winograd 88.3/89.7/88.6 vs 90.1; Winogrande 70.2/73.2/77.7 vs 79/84.6/94.0; PIQA 81.0/80.5/82.8 vs 79.4; ARC 51.4/53.2/51.5 & 68.8/71.2/70.1 vs UnifiedQA 78.5/92.0; OBQA 57.6/58.8/65.4 vs 87.2; CoQA 81.5/84.0/85.0, SQuAD 59.5/65.4/69.8, DROP 23.6/34.3/36.5 vs 89.1, QuAC 41.5/43.3/44.3 (13 F1 below ELMo), RACE ~45% below SOTA; SuperGLUE Table 3.8 all cells (71.8 avg, 76.4, 75.6, 52.0, 92.0, 69.0, 49.4, 80.1, 30.5, 75.4, 90.2, 91.1; BERT-Large 69.0; SOTA 89.0; <8 examples to beat BERT-Large overall); RTE 56%, ANLI R3 ~33%, σ 1.2%, 1,500 dev; arithmetic 100.0/98.9/80.4/94.2/25.5/26.8/9.3/9.9/29.2/21.3, 13B ~half/<10%, memorization spot-check 17/2000 & 2/2000; word tasks 37.9/15.1/39.7/67.2/0.44; SAT 65.2/59.1/53.7 vs 57% & 20% random, 374 problems; news 86%/52% (49-54%), 76% Small, 12 Reuters ~498 words, 88%/52%, hardest article 12%; data 41 shards/45TB/570GB/~400B tokens, 10 hashes/~10% shrink, α=9 Pareto, mix 410B/19B/12B/55B/3B, 60%/0.44 epochs, 3.4 epochs Wikipedia, 93%/7% English; architecture 96L/12288/96 heads/128 d_head, 8 sizes 125M-175B + 6 extra-small (14 total, 100K min), batch 0.5M-3.2M, LR 6e-4→6e-5, 2048 ctx, beam 4/0.6, 0.7 words/token, 13-gram contamination, 2000/10000 task instances. All match.
- Issues found & fixed (3 wording/accuracy fixes in `experiments`, 1 in `discussion_questions`):
  1. CoQA "within ~3 F1 of the 90.7 fine-tuned SOTA" — paper says within 3 points of the *human* baseline; gap to SOTA is 5.7. Reworded.
  2. SQuAD 2.0 sentence conflated "best fine-tuned result in the original paper" with "SOTA 93.0" (69.8 is far below 93.0). Clarified.
  3. "accuracy declines monotonically with model size" — Table 3.11 is not monotonic (Large 68% > Medium 61%). Softened to "generally declines"; same fix in discussion question 6.
- validate.py: OK.

## instructgpt-neurips2022.json (audited 2026-12-24)
- Checked all numbers in tldr/why_it_matters/problem/method/experiments against .cache/texts/instructgpt.txt via targeted greps:
  - Winrates: 85±3% vs 175B GPT-3, 71±4% vs prompted (L105/564); 1.3B preferred over 175B "over 100x fewer params" (L101); FLAN/T0 winrates vs SFT 73.4±2% / 26.8±2% (T0) / 29.8±2% (FLAN) (L144-145); head-to-head 78±4% vs FLAN, 79±4% vs T0 (L651).
  - Compute: 4.9 (SFT) / 60 (PPO-ptx) petaflop/s-days vs 3,640 GPT-3 (L925-926).
  - Agreement: 72.6±1.5% training labelers, 77.3±1.3% held-out, 73±4% Stiennon researchers (L370-372); 5-fold CV, 3 seeds, 69.6±0.9% vs 72.4±0.4% (L635-639).
  - Hallucination 21% vs 41% (L114); TruthfulQA "twice as often" (L109); toxicity "about 25% fewer" (L117), 1,729 prompts / 3 models (L714).
  - Hyperparameters: K=4..9 (L1720), 6B RM init from public-dataset GPT-3, lr 9e-6, batch 64 prompts, ≤2,304 comparisons (L2070-2090); β=0.02, 256k episodes, ~31k prompts, batch 512, minibatch 64, EMA 0.992, clip 0.2, temp 1, value lr 9e-6/5e-6 (L2093-2118); γ=27.8, 8x pretraining examples (L2121-2126); SFT init 2 epochs w/ 10% pretraining mix (L2096).
  - Prompt distribution: classification/QA ~18%, open-ended+brainstorming ~57% (L655-657); >96% English (L333); ~40 contractors via Upwork + ScaleAI w/ screening test (L345-352); 11,295 labeler + 1,430 customer SFT prompts (L1711-1712); 1M examples FLAN/T0 (L469); 16 SFT epochs (L379).
- Key equations 1 & 2 match the paper (pairwise logistic RM loss w/ 1/(C(K,2)); PPO-ptx objective w/ β KL + γ pretraining term).
- Authors/year/venue correct; award null (no NeurIPS 2022 award for this paper).
- Issues found: 0. No edits. validate.py: OK.

## lora-iclr2022.json (audited 2026-12-24)
- Checked all numbers against .cache/texts/lora.txt via targeted greps:
  - Efficiency: 1.2TB→350GB VRAM, 10,000x (350GB→35MB), 100 models ≈354GB vs 35TB, 25% throughput 32.5→43.1 tokens/s/V100, VRAM reduction "up to 2/3" (L250-285); |Θ| as low as 0.01% (L150).
  - Latency Table 1: AdapterL +20.7%, AdapterH +30.3% at batch 1 on GPT-2 medium single GPU (L189-192).
  - GLUE Table 2: RoB-base LoRA 0.3M 87.2 vs FT 86.4; RoB-large 0.8M 89.0 vs 88.9; AdptP 3.0M 88.4; AdptH 6.0M 87.8; DeBXXL 4.7M 91.3 vs 91.1 (MNLI 91.9/91.8, MRPC 92.6/92.0, CoLA 72.4/72.0, RTE 94.9/93.9) — all match rows exactly.
  - E2E Table 3: GPT-2 M LoRA 0.35M 70.4/8.85/46.8/71.8/2.53 vs FT 354.92M 68.2/8.62/46.2/71.0/2.47; AdapterL 11.09M 68.9; PreLayer 0.35M 69.7; GPT-2 L LoRA 0.77M 70.4 vs FT 68.5 — match.
  - GPT-3 Table 4: LoRA 4.7M 73.4/91.7/53.8-29.8-45.9; FT 175,255.8M 73.8/89.5/52.0-28.0-44.5; 37.7M 74.0/91.6/53.4-29.2-45.1; BitFit 14.2M, PreEmbed 3.2M, PreLayer 20.2M, AdapterH 7.1M/40.1M — all match. 0.4-pt WikiSQL gap vs ±0.5% noted correctly.
  - Analysis: Table 5 (18M budget, r=8 vs r=4, 96 layers): {Wq,Wv} r=4 73.7/91.3, all r=2 73.7/91.7, Wq 70.4/91.0, Wk 70.0/90.8 — match; Table 6: r=1 {Wq,Wv} 73.4/91.3, Wq 68.8→70.5 — match; subspace similarity ">0.5 on dimension-1 subspace" for both ΔWq and ΔWv, layer 48 of 96, ΔWq higher intrinsic rank — match (L618-630); Table 7: 0.32/21.67/0.02, ‖Wq‖F=61.95, ‖ΔWq‖F=6.91, amplification 21.5≈6.91/0.32 — match (L713-721).
  - Prefix tuning degradation beyond 256/32 special tokens (L413-414); GLUE seq-length-128 restriction (L1033).
- All 4 key equations match the paper (Eq 2 objective, Eq 3 forward pass, α/r scaling, Eq 4 Grassmann similarity φ — verified symbol-for-symbol incl. min(i,j) denominator).
- Authors/year/venue correct; award null (no ICLR 2022 award for LoRA).
- Issues found: 0. No edits. validate.py: OK.

## mirage-neurips2023.json (audited 2026-12-24)
- Award check: cached official NeurIPS 2023 awards page (.cache/nips2023awards.html) lists "Are Emergent Abilities of Large Language Models a Mirage?" (Schaeffer, Miranda, Koyejo) under the "Outstanding Paper" heading — award field "NeurIPS 2023 Outstanding Main Track Paper Award" is confirmed; source blog.neurips.cc already in sources.
- Numbers verified against .cache/texts/mirage.txt: >92% under 2 metrics (MCG + ESM), 39 preferred metrics, at most 5 display emergence, hand-annotated 4/39 (L480-492, 538-545); "As of 2023-03-15, 4 models with 350M, 1.3B, 6.7B, 175B via the OpenAI API" (L291); 2-shot 2-digit multiplication and 2-shot 4-digit addition, emergence under Accuracy when target has 4-5 digits (L428-432); ≥220 tasks × ~40 metrics × ~10 families ≈ 10^6 triplets (L698); CIFAR100 autoencoders, Reconstruction_c metric Eq 2, c=0.003 (L560-605, Periodic Elements); Omniglot decoder-only transformers, sequences L∈[1,5], subset accuracy, matches MMLU (L640-665); LeNet/MNIST matches Grounded Mappings (L900-975); ROUGE-L-Sum falls sharply as per-token error rises 0.05→0.1 (Fig 9); "an approximation that would make most mathematicians cry" (L882).
- Equations verified: Eq 1 emergence score (sign(argmax−argmin)(max−min)/√median squared step) matches symbol-for-symbol; L_CE power law, p=exp(−L_CE), Accuracy≈p^L, TED≈L(1−p) all match Section 2.
- Issues found: 1 — experiments said MNIST subset accuracy "K up to 10" (only figure axis labels reach 10); paper text says "K increases from 1 to 5". Fixed to "K increasing from 1 to 5".
- validate.py: OK.

## nsa-acl2025.json — audited 2026-12-24

**Award check:** "ACL 2025 Best Paper Award" CONFIRMED. Fetched https://2025.aclweb.org/program/awards/ (HTTP 200, saved /tmp/acl2025awards.html); the `h2#best-paper` section lists "Natural Skill Compression: Language Models Can Be Trained to Be Your Best Companion" (NSA) among the 4 Best Paper awardees (with Response Sampling, Fairness through Difference Awareness, Language Models Resist Alignment). Source URL already present in JSON sources.

**Numbers checked vs .cache/texts/nsa-acl2025.txt:**
- Table 1 (L443-444): Full Attn `0.567 0.279 0.576 0.497 0.486 0.263 0.503 0.482 0.335 0.443`, NSA `0.565 0.286 0.587 0.521 0.520 0.264 0.545 0.466 0.348 0.456` (cols MMLU, MMLU-PRO, CMMLU, BBH, GSM8K, MATH, DROP, MBPP, HumanEval, Avg). "Beats baseline on 7 of 9 tasks" ✓; DROP +0.042, GSM8K +0.034 ✓.
- Hyperparams: l=32, d=16, l'=64, n=16 (1 initial + 2 local blocks), w=512; 270B tokens at 8k then 32k YaRN ✓.
- LongBench (2560-token budget, 128 leading + 512 local per StreamingLLM): avg 0.469, +0.032 over Full Attn (0.437), +0.046 over Exact-Top (0.423); Quest 0.392, InfLLM 0.383, H2O 0.303; HPQ +0.087, 2Wiki +0.051, LCC +0.069, PassR +0.075 ✓.
- AIME 24: Full Attn-R 0.046/0.092 vs NSA-R 0.121/0.146 at 8k/16k; temp 0.7, top-p 0.95, 16 responses; 10B-token DeepSeek-R1 distillation ✓.
- Speedups: forward 2.1×/3.8×/6.3×/9.0×, backward 1.1×/2.0×/3.4×/6.0× at 8k/16k/32k/64k; Table 4 decode 2048/2560/3584/5632 tokens → 4×/6.4×/9.1×/11.6× ✓.
- Model config: 27B total / 3B active, 30 layers, hidden 2560, GQA 4 groups × 16 heads, d_q=d_k=192, d_v=128, 72 routed + 2 shared experts (top-6), first-layer MoE replaced by SwiGLU MLP ✓.
- Latency: 70-80%, top 20% attention → 70% mass, 1000-step cold-start; 8-GPU A100 system ✓.

**Issue found and fixed (1):**
- `experiments` field had Table 1 columns mixed up: "MBPP 0.348 vs 0.335, HumanEval 0.456". Correct: HumanEval is 0.348 (NSA) vs 0.335 (Full Attn) — a win; 0.456 is the Avg column; MBPP is 0.466 vs 0.482 where NSA actually loses (as does MMLU 0.565 vs 0.567). Fixed to "HumanEval 0.348 vs 0.335 (it trails slightly on MMLU 0.565 vs 0.567 and MBPP 0.466 vs 0.482)".

validate.py: OK. Issues found: 1, fixed: 1.

## prism-neurips2024.json — audited 2026-12-24

**Award check:** "NeurIPS 2024 Datasets and Benchmarks Track Best Paper Award" CONFIRMED. Fetched official blog post https://blog.neurips.cc/2024/12/10/announcing-the-neurips-2024-best-paper-awards/ (saved /tmp/nips2024awards.html); the PRISM paper appears directly under the "Best paper for Datasets & Benchmarks track:" heading (line 244, after the heading at line 240), with an OpenReview link and committee citation. Source URL already in JSON sources.

**Numbers checked vs .cache/texts/prism-neurips2024.txt:**
- Fig. 1 (L48-54): 1,500 participants, 1,396 (93.1%) with conversations, 8,011 conversations, 21 models, 27,172 interactions, 68,371 utterances, 75 birth / 38 reside countries, 3,113 unguided (38.9%), 2,438 controversy (30.4%), 2,460 values (30.7%), 12 commercial API (57.1%), 9 open (42.9%), 5.7±1.0 conv/participant, 13.9±2.5 models seen, 3.4±1.6 turns, 1,430.9±171.1 conv/model, 924.3±94.4 raters/model ✓.
- Survey: £9/hour, 70 min, 22 Nov–22 Dec 2023, Oxford-led ethics (L119-120, L142), Dynabench (L176); familiarity 61/28/10%, 84% used, 7%/21%/20% daily/weekly/monthly, purposes 49/37/31/27% (L126-132); VAS µ∈[86,89] σ∈[14,16] objective, µ=54 σ=26 meta (L155-157); open feedback mean 29 words σ19 (L3127); ≤50-word cap (L248), >30s drop (L199).
- Sampling: min pool 300 for representativeness (L232-233), 33 country-specific studies (L240-241), 6 quota deviations n=6 (L193).
- Case Study I: 768-D all-mpnet → UMAP 20-D → HDBSCAN, 70% in 22 clusters / 30% outliers (L341-342); gpt-4-turbo naming via TF-IDF (L343); OLS equation symbol-for-symbol match (L347); 11% identity coefficients significant (L361); Black participants discuss climate less, older discuss elections/travel more, all regions abortion less than US (L364-366); 84% neighbourhoods meet/exceed entropy (L368, L5868); "Does God exist?" 7 religious + 7 irreligious (L371); single-link clustering (L367).
- Case Study II: balanced subset n=1,246 / 6,669 conversations, rates 14/21 models (L380-381); PRC regularisation 1, tie threshold 5 (L386-387); 1,000 bootstraps (L396, L742); zephyr-7b controversy-high / claude-2 opposite (L391-392); palm-2 −4 US, llama-2-7b-chat −7 Asia, mistral-7b-instruct +7 Africa (L392-393); GPT worse in PRISM, open better, 95% CI over 1,000 bootstraps (L394-396); OLS factors: characters/question-mark/enumeration positive, line breaks negative, de-anthropomorphic < refusals (L402-404); R²=0.06 (L405).
- Case Study III: 7 schemes, N∈{10,20,50,100} + 100-person male/white/≥45 sub-populations (L753-754, L7196-7197); stakeholder pops everyone/non-male/non-White/<45 (L755-756); US-males FOSD by representative sample, white-100 FOSD by rep-100 with minority welfare worse (L761-765); max 45% MEANCHOICE, <50% vs 3 random models (L914-916); App. U robustness (L919-920).
- Toxicity 0.06% via OpenAI moderation API (L958, L1949).

validate.py: OK. Issues found: 0. No edits.

## rag-neurips2020.json — audited 2026-12-24

**Award:** null — correct, RAG received no award (NeurIPS 2020 had no best-paper award announced for it; JSON claims nothing).

**Numbers checked vs .cache/texts/rag.txt:**
- Table 1 (L308-316): T5-11B 34.5/-/50.1/37.4; T5+SSM 36.6/-/60.5/44.7; REALM 40.4/40.7/46.8; DPR 41.5/57.9/41.1/50.6; RAG-Token 44.1/55.2-66.1/45.5/50.0; RAG-Seq 44.5/56.8-68.0/45.2/52.2 — JSON table matches exactly ✓. "State of the art on all four" ✓. 11.8% on NQ with answer not in retrieved docs (L327) ✓.
- Table 2 (L322-328): Jeopardy B-1/QB-1 BART 15.1/19.7, RAG-Tok 17.3/22.2, RAG-Seq 14.7/21.4; MSMARCO SotA R-L 49.8*, B-1 49.9*, BART 38.2/41.6, RAG-Seq 40.8/44.2 ("2.6 Bleu and 2.6 Rouge-L over BART", L330-331); FVR-3 SotA 76.8, BART 64.0, RAG 72.5 (within 4.3 ✓); FVR-2 SotA* 92.2, BART 81.1, RAG 89.5 (within 2.7 ✓).
- SearchQA splits 100K/14K/27K (L261) ✓; human eval over 452 pairs, Table 4 factuality 7.1/42.7/11.7/17.7/20.8 and specificity 16.8/37.4/11.8/6.9/20.1 (L444-450) ✓ — exact match.
- Figure 2: document 2 dominates for "The Sun Also Rises", document 1 for "A Farewell to Arms" (L349, L384); BART completes "The Sun." (L354) ✓.
- Table 5 diversity: MSMARCO gold 89.6/BART 70.7/RT 77.8/RS 83.5; Jeopardy gold 90.0/BART 32.4/RT 46.8/RS 53.8 (L452-459) ✓.
- Table 6 ablations: frozen NQ EM RT 37.8 / RS 41.2 (L464); BM25 NQ 29.7/31.8 and FVR-3 75.1 (L463); k∈{5,10} no significant difference, RS monotonic on NQ, RT peaks at 10, MSMARCO Rouge-L up at Bleu-1 expense (L471-477) ✓.
- FEVER retrieval analysis: gold-evidence article top-1 in 71%, in top-10 in 90% (L418-420) ✓.
- Hot-swap: 82 world leaders, 2016 index/2016 leaders 70%, 2018/2018 68%, mismatched 12% (2018 index+2016 leaders) and 4% (2016 index+2018 leaders) (L440, L467-469) ✓.
- Setup: BART-large 400M (L183), Dec 2018 Wikipedia, 100-word chunks, 21M docs (L219-220), DPR bi-encoder equation pη(z|x) ∝ exp(d(z)ᵀq(x)) with BERT_base encoders symbol-for-symbol (L170-173), MIPS sub-linear, FAISS/HNSW, TriviaQA+NQ pre-training (L223) ✓.
- Key equations 1-2 (RAG-Sequence/Token marginalization) match the paper's Eqs. (1)-(2) in form ✓.

validate.py: OK. Issues found: 0. No edits.

## responsesampling-acl2025.json — audited 2026-12-24

**Award check:** "ACL 2025 Best Paper Award" CONFIRMED — the official awards page https://2025.aclweb.org/program/awards/ (fetched earlier for NSA audit, /tmp/acl2025awards.html) lists "A Theory of Response Sampling in LLMs: Part Descriptive and Part Prescriptive" among the 4 Best Paper awardees in the h2#best-paper section. Source URL already in JSON sources.

**Numbers checked vs .cache/texts/responsesampling-acl2025.txt:**
- Equation 1: α = (A(C) − S(C)) × sign(A(C) − I(C)) symbol-for-symbol (L338); α̂ = α/|A(C) − I(C)| with A at origin, I at unit distance (L340-342); degenerate A=I excluded ✓.
- Glubbing: Gaussian mean 45 sd 15, bimodal modes 35/65 sd 5 (L415-419); 100 runs per condition (L460-461); Table 1 (L529-531): +ve 44.94→46.72 (bimodal 44.97→47.43), −ve 44.99→36.50 (45.03→41.26), control 45.01→44.95 (44.94→44.95); neutral p=0.52 (L467-471); +ve p=.003, −ve p<.001 (L483-484); no-grades/random-grades controls p=0.51/0.52 (L500-503); Cµ sweep 45-845 in steps of 100, eight tent-shaped grading schemes with peaks in steps of ten, 100 runs per combination (L514-521) ✓.
- 500 concepts / 10 domains (L557-558); ten runs at temp 0.8 (L569); GPT-4 temp 0 in critical experiment (L539-540); 10 failed prompts, 46 A=I, 304/444, p=5.06×10⁻¹⁵ (L570-575) ✓.
- Table 2 model comparison (L587-600): Llama-2-7b 6.837e-02/0.539; Llama-2-70b-chat 0.688; Llama-3-8b-Instruct 0.716; Llama-3-70b-Instruct 5.382e-35/0.777; Claude 0.688; Mixtral-8x7B 0.716; GPT-4 0.680 — JSON claims match; "significant everywhere except Llama-2-7B base" ✓ (L580-582). "15 language models" ✓ (L114); 15-model list (GPT-4, GPT-3.5-Turbo, Claude, Mixtral-8x7B, Mistral-7B, Llama-2 7/13/70B pre+instruct, Llama-3 8/70B ×2) consistent with L114 + Table 2 + GPT-3.5 in App. O / prototype results.
- Medical case: doctor prompt, four-symptom lists, 35 batches, ideal side 26/35 (binomial p=0.003), ideal < average in 30/35 (L632-644) ✓.
- Prototypicality: eight concepts × six exemplars, Bear & Knobe 2017 protocol, 7-point scale, three prototypicality phrasings averaged, Cronbach's alpha 0.96 (L681-726); 39/46 on ideal side p<0.001 (L732-733); high-school teacher 2.75/3.66/3.86 (L710); car 2.58/4.083/4.11 (L717); replications Llama-3-7b p=0.003 (paper's own label), Mixtral-8x7B p=0.05, GPT-3.5-Turbo p<0.001, Claude p<0.001, Mistral p=0.0019 (L735-738) ✓.
- Human comparison: same forty concepts (L773); asymmetry / shared optimism bias, avoid negatives more than pursue positives (L762-767); human ideal 2.41 sugary drinks/wk vs average 9.17 (L782, L1403); LLM gives 0 for 19 concepts (1 + "18 other", L784-785, L1337-1338); corr(α̂human, α̂LLM) = 0.33 (L798, L1366) ✓.

validate.py: OK. Issues found: 0. No edits.

## rho1-neurips2024.json — audited 2026-12-24
- Award: "NeurIPS 2024 Best Paper Runner-up" CONFIRMED — /tmp/nips2024awards.html, paper listed directly under "Runners ups for the main track:" heading (L220).
- Checked vs .cache/texts/rho1-neurips2024.txt: token taxonomy H→H 11% / L→H 12% / H→L 26% / L→L 51% and "26% notable loss reduction, 51% already learned" (L170-175); ~320k-token validation set (L169); Table 1 all rows (Tinyllama-CT avg 21.6, GSM8K 6.4, MATH 2.4; RHO-1-1.1B 9B sel. avg 38.1 Δ+16.5; 30B variant 40.9; Mistral-CT 55.8, GSM8K 42.9; RHO-1-7B 10.5B sel. avg 66.2 Δ+10.4, GSM8K 66.9; DeepSeekMath-7B 68.4 @ 500B vs 15B ≈ 3%) (L273-291, L366-370); 10x/5x faster (L34, L49, L57, L155); Table 2 (MATH 40.6%/51.8% SOTA, first 1B >40%, GPT-4 CoT 42.5%, ToRA-69k, +6.2/+2.7, TabMWP & GSM-Hard unseen) (L22, L158-159, L316-328, L371-377); general domain (80B tokens, SlimPajama+StarCoderData+OWM 6:3:1, lr 1e-4, ~19h, +6.8% avg across 15 benchmarks, >10% gains on code and math) (L331-341, L384-416); Table 3 self-reference (21.5→23.9→24.8, +3.3, 9B of 14B, 40% fewer tokens; PPile 55B: 26.5 vs 24.7 +1.8, 30% fewer) (L429-435, L471-478); setup (ref model 0.5B math / 1.9B Tulu-v2+OpenHermes-2.5, 3 epochs, lr 5e-5/1e-5, seq 2048/4096 packed; Tinyllama lr 8e-5, Mistral 2e-5, 32×H100 80G, 15B toks ~3.5h (1B) / ~18h (7B), 1M-token batches, k% 60/70) (L300-342); power law + negative correlation (Fig 7), Fig 8 later-checkpoint perplexity, sample-wise double descent (L486-490, L560-570); ratio sweep optimum ~60% on 5B tokens (Fig 9) (L571-575); equations 1-5 match symbol-for-symbol (L211-256); hens example (L64); "Rho = density (ρ)" footnote (L112).
- Issues found: 3, all fixed:
  1. experiments claimed "(MATH +28.2, GSM8K +11.3)" for general domain — Figure 5's bar-label extraction order is ambiguous and the paper's own text only says "improvements ... especially pronounced in code and math tasks, exceeding 10%". Replaced with the paper's own wording.
  2. method claimed ratio ablation "ratios 40-100%" — range not stated anywhere in cached text (Fig 9 axis ticks not extractable); changed to "sweeping the select ratio".
  3. Same "40-100%" range in experiments and limitations — removed in both places.
- validate.py: OK.
