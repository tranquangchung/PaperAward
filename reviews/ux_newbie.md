# UX review — Persona "Newbie"

Final-year CS undergraduate / new master's student, non-native English speaker.
I know Python, basic calculus and matrices, and what a neural network is from one
online course. I do **not** know attention, self-supervised learning, diffusion,
RLHF, or speech features. I get discouraged by long dense text and by formulas
with no intuition. I tested https://paperaward.pages.dev by screenshot + rendered
text, in the order: home, About, ResNet, Attention, wav2vec 2.0, DPO, VGGT.

**Headline, honestly:** the writing is accurate and the glossary at the end is
genuinely useful, but there is *no picture anywhere* — not one diagram, figure,
analogy-first box, or worked example on any page I opened. Every paper is a wall
of dense prose and equations, written for someone who already knows the field.
For a newbie like me, I skimmed Method/Experiments on the harder papers and
would give up before finishing most of them. The site promises "deep, readable"
— I found "deep", rarely "readable" at my level.

---

## Home page

First impression: clean, professional, easy to scan. I immediately understood
"51 papers, filter by domain/conference/year". But I did **not** know where to
start. The first cards are all 2025 papers I have never heard of, with TL;DRs
that are themselves dense mini-papers (e.g. the MegaSaM card runs to ~110 words
with "differentiable bundle adjustment", "BA Hessian", "observability").
Sorting is newest-first by default, so the classics I *have* heard of (ResNet,
Attention) are buried at the bottom. There is no "Start here / recommended path
for beginners", no plain-English one-liner per card, and difficulty dots
(●●●○○ 3/5) mean nothing to me — 3/5 of what? The tags are jargon
(`structure-from-motion`, `bundle-adjustment`) I cannot use to judge relevance.

Would I return? Only if a teacher sent me a link. As a discovery page, no.

## About page

Readable and reassuring about verification — but aimed at PhDs ("journal club",
"Machine-checked schema", `tools/validate.py`). It never says what I, a beginner,
will actually get: how long a page takes, whether I need maths, whether there
are pictures. The phrase "assume no prior reading of the paper itself" is
promising, but "every page lists its prerequisites" turned out to mean a list of
topics I must already know, with no links to learn them. I read the whole page
(it is short) and still left unsure whether I am the audience.

---

## 1. ResNet (CVPR 2016) — Vision

### 1. TL;DR + "Why this paper matters" only

In my own words: Deep networks used to get *worse* when you stacked more
layers, not better, and nobody knew why. ResNet adds a shortcut that copies the
input straight to the output, so each block only has to learn a small correction
instead of the whole thing. That let people train 152-layer networks, and they
won the big image competitions.

**Understanding after TL;DR + Why: 4/5.** This is the best opening on the site.
The degradation problem is stated with real numbers (34-layer worse than
18-layer), and the residual idea is in one sentence I can repeat.

### 2. Section by section

- **Prerequisites — 3/5.** Honest list, but just names: "Vanishing/exploding
  gradients: why deeper plain networks are harder to optimize than shallow ones"
  restates the term instead of explaining it. I know CNNs roughly; I would have
  needed one line on what a convolution *does* to an image.
- **Problem — 4/5.** Kept reading. Concrete numbers, clear "not overfitting"
  distinction. Lost slightly at "Highway networks ... gated shortcuts and
  auxiliary supervisory signals" — never explained, dropped.
- **Method — 3/5, skimmed the second half.** The first idea clicked:
  "a block that wants to behave as an identity mapping can simply drive F toward
  zero". Then it collapsed into architecture soup: `conv2_x…conv5_x`,
  "Bottleneck block ... 256→64→64→256", "Option B is used for the deeper
  models". No diagram of a residual block vs a plain block — I had to imagine
  the skip arrow from words. "Implementation details" (scale augmentation,
  PCA-based photometric distortions) I skipped entirely.
- **Key equations — 2/5.** In the screenshots the equations render once and
  cleanly; Equations 1–3 are fine (short, explained). Equation 4's explanation
  then re-lists the bottleneck channel sequence in prose, which I had to
  re-derive from the architecture text. The problem is density, not rendering:
  four equations, no numeric example, and the "why" is mostly restated, not
  shown.
- **Experiments — 2/5, skimmed.** Table after table, mostly numbers I cannot
  interpret: what is a good top-1 error? Is 25.03% good? No sentence like
  "human-level is ~5%". I kept only: deeper residual beats shallower, ResNet-152
  won. "PASCAL VOC test mAP", "COCO val mAP (@[.5,.95])" — undefined here.
- **Limitations — 4/5.** Short, honest, plain. Kept reading.
- **Impact — 3/5.** True, but vague: "default backbone", "core building block
  of Transformers". I did not yet know what a Transformer is, so this did not
  land.
- **Reading guide — 1/5.** It tells me to read the *paper's* Section 3 and
  Fig. 4 — I came here to avoid the paper. Useless to me as written.
- **Glossary — 5/5.** The best part of the page. I used it backwards: read the
  page, then came back here to decode terms. It should be *above*, not below.
- **Discussion questions — 1/5.** PhD-level ("implicit ensembles of shallower
  nets?"). I could not answer one.

### 3. Can I explain it / sketch it?

Explain to a friend: **yes** — "skip connection, learn the correction not the
whole function". Sketch a diagram: **no, not from this page alone** — I never saw
one, so I would guess the arrow goes around two conv layers but I am not sure
where the addition happens, or what changes when dimensions change.

Missing: (1) a residual-block diagram (plain vs residual, side by side);
(2) a tiny numeric example: x=5, F(x)=1 → y=6, and "if F learns 0, y=x";
(3) a "what to remember" box at the top; (4) one sentence per experiment table
saying what it *proves* in plain words.

### 4. My 3 questions

1. Why exactly does learning F(x)=H(x)−x help the *gradient*? "Easier to learn
   perturbations" is a slogan, not a mechanism.
2. If the shortcut adds nothing, why doesn't the network just ignore the conv
   layers and set F=0 everywhere?
3. What does "top-1 error 21.43%" mean in everyday terms — is that good?

---

## 2. Attention Is All You Need (NeurIPS 2017) — NLP

### 1. TL;DR + "Why this paper matters" only

My words: Before this, translation models processed words one by one, which was
slow and forgot the start of long sentences. The Transformer lets every word look
at every other word at once, so it trains in parallel and got better translation
scores. Almost all modern AI (ChatGPT etc.) is built on this design.

**Understanding: 3/5.** I got "no recurrence, everything attends to everything"
and why that matters, but "sequence transduction", "BLEU 28.4" and "parallel"
were just words. I have no feel for what BLEU 28.4 is.

### 2. Section by section

- **Prerequisites — 2/5.** This list *assumes* the answer: "Attention as weighted
  lookup: a query vector scores key vectors..." — that IS the paper's core idea,
  handed to me as homework. "If you know GNMT or Bahdanau attention, you are
  ready" — I know neither. I am not ready, by the page's own definition.
- **Problem — 3/5.** Kept reading. The "O(n) steps for information to travel"
  idea finally gave me intuition for why recurrence is slow. Lost at
  "Factorization tricks and conditional computation improved efficiency" (never
  explained).
- **Method §1 (architecture) — 2/5.** "N=6 identical layers", "d_model=512",
  "LayerNorm(x+Sublayer(x))" — I could follow the *shape* (encoder/decoder)
  but not why 6, why 512, or what LayerNorm normalizes. The masked-attention
  explanation ("illegal connections are set to −∞") I understood only after
  reading it three times. No architecture diagram — the Reading guide itself
  says "Figure 1 first. Everything else explains one box of that diagram", but
  **the site has no Figure 1**. That sentence made me angry: I was promised a
  picture that does not exist here.
- **Method §2 (Scaled Dot-Product Attention) — 3/5.** Best explained section.
  The variance argument ("dot product has variance d_k") is the one place a
  formula gets a *why*. Still, "softmax turns scores into weights" is asserted,
  not shown. A numeric toy example (3 words, scores 2, 1, 0 → weights) would
  have fixed this.
- **Method §3 (Multi-head) — 1/5, gave up.** "projects Q, K, V h times ...
  concatenates the h outputs, and projects again" — I lost the thread. The
  example "one head tracking syntactic attachment, another tracking coreference"
  is exactly the kind of claim I cannot verify or picture. The ablation
  (−0.9 BLEU for single head) does not help me understand *what* a head is.
- **Method §4 (positional encodings) — 2/5.** I understood *why* order must be
  injected ("permutation-invariant"), not *how* sin/cos does it. The formula
  `PE(pos,2i)=sin(pos/10000^(2i/d_model))` is opaque to me.
- **Method §5 (complexity table) — 3/5.** The table finally made the win
  concrete (O(1) vs O(n) sequential ops). Skimmed §6 training recipe entirely
  (Adam β1=0.9, β2=0.98, warmup 4000 steps — no intuition).
- **Key equations — 2/5.** Eq. 1 good. Eq. 2 (MultiHead) unreadable to me as
  written. Eq. 5 (learning-rate schedule) is pure noise — no explanation of why
  it has this shape, and it is not "key" to understanding the idea.
- **Experiments — 2/5.** BLEU tables with no baseline intuition. "beats the
  previously reported best results ... by more than 2.0 BLEU" — is 2 BLEU a lot?
  The EN/FR inconsistency note (41.8 vs 41.0) is honest but I do not care; I
  want to know if it translates well.
- **Limitations / Impact — 4/5 and 3/5.** Limitations are clear and I believed
  them (quadratic cost!). Impact is a list of famous names (BERT, GPT, ViT)
  that I cannot yet connect to this paper.
- **Glossary — 4/5.** Q/K/V entry ("query is what a position is looking for")
  is the best definition on the whole site. Again: too late.
- **Reading guide — 2/5.** Tells me to "work the dimensions through by hand"
  and read "a modern implementation (nanoGPT) side by side". I am a newbie
  reading an explainer; sending me to code before I understand is backwards.

### 3. Can I explain it / sketch it?

Explain to a friend: **partially** — "every word looks at all words and weighs
how relevant they are". Sketch: **no**. I cannot draw the encoder/decoder stack,
where masking goes, or what a head is. I need the famous Figure 1 redrawn in
simple terms, plus a 3-word attention example with numbers.

Missing: architecture diagram; Q/K/V worked example with actual numbers;
"attention in one sentence" analogy (library / search); a BLEU scale bar
("random ~5, good ~30, human ~50"); multi-head explained as "8 separate
lookups with different questions" *before* the formula.

### 4. My 3 questions

1. What *is* a "head" physically — 8 separate copies of the same thing, or 8
   different things? And why 8?
2. If attention can see everything, why does the decoder need masking? What
   would go wrong in one concrete example?
3. Why divide by √d_k and not by d_k or by 10? What breaks numerically?

---

## 3. wav2vec 2.0 (NeurIPS 2020) — Speech

### 1. TL;DR + "Why this paper matters" only

My words: Speech models needed thousands of hours of transcribed audio, which
most languages do not have. This paper learns from raw unlabeled audio by
hiding parts of it and asking the model to guess what was hidden from a set of
discrete "speech units", then fine-tunes on as little as ten minutes of labels.
That made speech recognition possible for languages with almost no data.

**Understanding: 3/5.** The *goal* (unlabeled → ten minutes) is clear and
exciting. The *mechanism* in the TL;DR — "CNN encodes the waveform, a Transformer
builds contextualized representations over masked spans, ... contrastive task ...
quantized latent representation among distractors ... Gumbel-softmax product
quantization" — is five jargon terms in one sentence. I nodded along, then
realized I understood none of it.

### 2. Section by section

- **Prerequisites — 1/5.** This is the worst prerequisite list I saw. It assumes
  Transformers, BERT masking, contrastive learning, CTC, *and* "vector/product
  quantization ... Gumbel-softmax trick and straight-through estimator". That is
  five papers' worth of background. "SimCLR/MoCo familiarity helps but the paper
  defines everything it uses" — the *paper* defines it; this explainer mostly
  restates the jargon. I am told I need all of this before starting, then given
  none of it.
- **Problem — 3/5.** Kept reading. The ~7,000 languages point and "reconstructing
  filter bank input features" failing because it teaches the model to copy noise
  — that intuition landed. "pseudo-labeling, noisy-student self-training" I
  skimmed past (named, not explained).
- **Method — 1/5, mostly skimmed/skipped.** "Architecture overview" is three
  components in prose (feature encoder f, context network g, quantization
  module). No diagram of the three boxes and their arrows. "Feature encoder":
  "seven blocks ... strides (5,2,2,2,2,2,2) and kernel widths (10,3,3,3,3,2,2),
  giving an output rate of 49 Hz" — I cannot check, picture, or remember any of
  this. "Quantization module" (product quantization, G=2, V=320, "theoretical
  maximum of 102.4k codewords") I gave up on after two paragraphs. The one
  sentence that saved the section: "quantization is applied only to the targets,
  never to the Transformer's inputs — an ablation shows this is the single most
  important design choice". That is the paper's key insight and it appears as a
  throwaway line in a paragraph of numbers.
- **Masking / Objective — 2/5.** BERT analogy helped ("mask spans in latent
  space"). "p=0.065 and M=10, about 49% of time steps are masked ... mean span
  length 14.7 steps (299 ms)" — numbers with no picture of what a masked span
  looks like in a waveform. "InfoNCE-style softmax over cosine similarities at
  temperature κ=0.1" — I know the words softmax/cosine from matrices, not what
  the model is *choosing* between. The K=100 distractors idea is actually
  simple ("pick the right one out of 101") and was buried.
- **Training / Fine-tuning — 1/5, skipped.** "64 V100s for 1.6 days (batch
  1.6 h of audio, 250k-sample crops)" — this tells me it is expensive, nothing
  about the idea. "SpecAugment-like strategy ... masking spans of time steps and
  blocks of 64 channels" — skipped.
- **Key equations — 1/5.** Eq. 1 (Gumbel-softmax) I could not parse at all.
  Eq. 3 (InfoNCE) explanation is the best of the four, but still no worked
  example: what are c_t and q_t as actual vectors? Eq. 4 is cut off in the
  rendered text I got.
- **Experiments — 2/5, skimmed.** The low-resource table is the story: "Ten
  minutes is just 48 recordings averaging 12.5 s" — that one line made the
  result *real* for me. But WER itself is never defined in the sections I read
  first ("4.8/8.2% WER" — 4.8% of *what*? words wrong? I guessed, but should not
  have to). The 100-hour and 960-hour tables are walls of numbers; I extracted
  only "pre-training helps most when labels are scarce".
- **Limitations — 4/5.** Honest and clear ("all ASR results are on
  LibriSpeech ... No evaluation on conversational speech ... or other
  languages"). This actually *undermined* the "7,000 languages" promise — good
  that it is here, but it should be flagged in the TL;DR, not 2000 words later.
- **Impact / Glossary / Discussion — 3/5, 4/5, 1/5.** Impact lists follow-up
  papers (HuBERT, data2vec, WavLM) I cannot place. Glossary is again the most
  useful part ("Distractors: K=100 quantized latents ... Same-utterance sampling
  is essential"). Discussion questions are research-level.

### 3. Can I explain it / sketch it?

Explain to a friend: **the goal, yes; the method, no.** "Hide chunks of audio,
guess which speech-unit they were" is the closest I get, and I am not sure the
units are learned vs given. Sketch: **no**. I cannot draw CNN → Transformer →
quantizer, where masking happens, or what a "distractor" is drawn from.

Missing: (1) the three-box architecture diagram the Reading guide calls
"Figure 1" (again, not on the site); (2) a waveform picture with masked spans
greyed out; (3) WER explained in the first paragraph ("words wrong per 100");
(4) the quantized-targets-vs-continuous-targets insight promoted to its own
callout box with the 62%→78% "easier task, worse model" paradox explained in
plain words; (5) a prerequisite *primer* (one paragraph each: what is CTC, what
is a codebook) instead of a prerequisite *wall*.

### 4. My 3 questions

1. What *is* a quantized speech unit, concretely? Is it like a phoneme, a letter,
   or something the model invents with no meaning?
2. Why hide spans in the *latent* space (after the CNN) instead of just blanking
   the waveform?
3. If the model is trained with no labels, where does the "correct answer" come
   from? Who decides which of the 101 candidates is right?

---

## 4. DPO (NeurIPS 2023) — NLP

Note: `snap.sh --text` returned empty for this page (the screenshot rendered
fine), so I read it from the screenshot and the underlying paper JSON, which is
what the page renders.

### 1. TL;DR + "Why this paper matters" only

My words: The usual way to make ChatGPT-like models behave nicely (RLHF) is a
complicated two-stage pipeline with a separate reward model and reinforcement
learning. DPO skips both: train directly on pairs of "good answer / bad answer"
with one simple loss. It works about as well and is much simpler.

**Understanding: 3/5.** The *motivation* (RLHF is expensive and fragile) I fully
got. The mechanism — "closed-form optimal policy", "reward reparameterized in
terms of the policy", "binary cross-entropy over log-probability ratios" — I
recognized the words but could not rebuild the idea from them. "Your language
model is secretly a reward model" is a great title and, to me, a riddle.

### 2. Section by section

- **Prerequisites — 2/5.** Honest that I need RLHF/InstructGPT, sigmoid, BCE,
  KL-divergence "at an intuitive level". I have heard of KL divergence but never
  used it; "intuitive level" is doing heavy lifting. No link or primer.
- **Problem — 3/5.** Kept reading. Three pain points (complexity, instability,
  information loss) are well put. "partition function summed over all possible
  completions — intractable" I understood as "cannot compute it", which is
  enough for the problem statement.
- **Method — 2/5, skimmed Steps 1–2, followed 3–4.** The four-step derivation
  structure is genuinely good pedagogy. Step 1 ("adding and subtracting the log
  partition function Z(x)") I could not follow at all — it is asserted that this
  "decomposes" the objective. Step 2 ("Inverting the relationship gives ...
  r(x,y) = β log(π_r/π_ref) + β log Z(x)") I memorized as symbols, not meaning.
  Step 3 clicked: "the term β log Z(x) cancels exactly" because only *differences*
  of rewards for the same prompt matter — that is the whole trick and it took
  me three readings. Step 4 (binary cross-entropy, no sampling, no value
  function) I finally understood. The gradient intuition at the end ("increases
  the log-probability of the preferred completion and decreases that of the
  dispreferred one") is the plainest explanation in the section and should be
  at the *start*.
- **Key equations — 2/5.** Only 3 equations, which is merciful. Eq. 1 (RLHF
  objective) I could parse. Eq. 2 (the ⇔ change of variables) is the heart of
  the paper and its explanation is one long sentence I had to re-read. Eq. 3
  (DPO loss) I can now recite, but I still do not have a numeric example:
  given π_θ and π_ref for one good and one bad answer, what is the loss?
- **Experiments — 2/5.** "Sentiment control ... 22 training runs ... DPO
  produces by far the most efficient frontier" — I do not know what a
  reward–KL frontier *is*, so the headline result of the paper was lost on me.
  The TL;DR part landed better ("61% GPT-4 win rate ... exceeding PPO's best of
  57%"), because win rate is intuitive. "GPT-4 win rate" is used as a judge
  throughout with only a late caveat that GPT-4 prefers longer, repetitive text
  — I would have trusted it more at first reading.
- **Limitations — 4/5.** Clear, honest (offline training, distribution shift,
  scale ≤ 6B, judge-prompt sensitivity).
- **Impact / Reading guide — 3/5, 3/5.** Impact is plausible ("ten-line PyTorch
  implementation") but I never saw those ten lines — Appendix B is mentioned,
  not shown. Reading guide is the best of the five ("work through Eqs. 3–7 with
  a pen") but it assumes I already have the paper open.
- **Glossary — 4/5.** "implicit reward" and "reference policy" entries finally
  made the derivation's vocabulary stick.

### 3. Can I explain it / sketch it?

Explain to a friend: **the slogan, yes** ("skip the reward model, just train on
good-vs-bad pairs"). The *why it works* (the cancellation) I can explain only
by reciting "Z(x) cancels because we only compare two answers to the same
prompt" — I believe it but do not feel it.

Sketch: **no diagram exists to copy**, but this one is easy to draw *if* shown:
prompt → two completions → "which is better?" → loss. The missing piece is a
before/after pipeline diagram: RLHF (SFT → reward model → PPO) vs DPO
(SFT → preference pairs → one loss). That single picture would teach more than
the whole Method section.

Missing: pipeline comparison diagram; one numeric loss example; "implicit
reward" introduced with an analogy (the model's log-probability ratio *acts
like* a score); frontier plot explained in words; the actual 10-line code
snippet embedded on the page.

### 4. My 3 questions

1. Why does the optimal policy have a closed form at all? What is special about
   the KL penalty that makes this solvable when other objectives are not?
2. If DPO never samples from the model during training, how does it know what
   the model *would* say? Is the preference data always from an older model?
3. What is β in plain words — how "brave" is the model allowed to move away
   from the reference model, and what goes wrong if β is too big or too small?

---

## 5. VGGT (CVPR 2025) — Vision

### 1. TL;DR + "Why this paper matters" only

My words: To build a 3D model from photos used to take minutes of complicated
optimization (matching, triangulation, bundle adjustment). VGGT is one neural
network that looks at a pile of photos and directly predicts the camera poses,
depth, and 3D points in one fast pass. It is faster and more accurate than the
old pipelines.

**Understanding: 3/5.** The *what* (photos → 3D, one pass, 0.2 s) I got. The
TL;DR's own explanation ("replaces the classical multi-stage pipeline ...
pairwise-reconstruction-plus-global-alignment recipe of DUSt3R/MASt3R") assumes
I know SfM, which I do not. "Dense 3D point maps" and "tracked point
correspondences" I had to guess at.

### 2. Section by section

- **Prerequisites — 1/5.** The heaviest prerequisite wall yet: Transformer
  attention, camera intrinsics/extrinsics, rigid transforms, perspective
  projection, quaternions, SfM/MVS, DUSt3R/MASt3R ("Reading the DUSt3R paper
  first makes VGGT's design decisions much clearer"), aleatoric uncertainty.
  This is a paper for people who have already read two other papers. As a
  newbie I am told to go read DUSt3R first — so why am I here?
- **Problem — 2/5.** I understood "old way = optimization pipeline, slow, and
  DUSt3R needs a stitching step". But I have no picture of what triangulation
  or bundle adjustment *do*, so "replaces the pipeline" is abstract. The
  question ("can one transformer predict every key 3D quantity in one pass?")
  is well phrased and I kept it.
- **Method — 1/5, skimmed heavily.** "Task formulation" (f((I_i)) = (g_i, D_i,
  P_i, T_i), camera g = [q, t, f] ∈ R^9, quaternion, first-camera frame) I
  could parse symbolically but not spatially — I have never seen a point map.
  "Backbone: Alternating-Attention" (24 blocks, frame-wise then global
  self-attention, frozen DINOv2 patchification, QKNorm, LayerScale) — I lost
  the thread completely; this is the most compressed prose on the site. The
  one idea I retained: "predict cameras, depth, AND point maps even though
  they are redundant, because joint supervision helps". "Over-complete
  prediction" is a good idea, explained in one paragraph after 1500 words of
  architecture detail.
- **Key equations — 2/5.** Eq. 1 (task definition) is useful as a summary.
  Eq. 2 (multi-task loss) fine. Eq. 3 (Huber) and Eq. 4 (uncertainty-weighted
  depth loss) I skimmed — "−α log Σ term that prevents the network from
  cheating by inflating uncertainty" is a nice intuition, but I do not know
  what Σ is visually.
- **Experiments — 1/5, skimmed.** Metric soup: AUC@30, RRA/RTA, Chamfer
  distance, PSNR/SSIM/LPIPS, AJ/δ_avg^vis. "85.3 on RealEstate10K and 88.2 on
  CO3Dv2 in ~0.2 s — beating everything" I believed but could not evaluate:
  is 85.3 good? The runtime table (1 frame 0.04 s → 200 frames 8.75 s, 40.6 GB)
  was the most concrete part. "VGGT + bundle adjustment: 93.5/91.8" — so the
  optimization it claims to replace still helps a lot; that tension is in the
  Limitations, not here.
- **Limitations — 4/5.** Clearest limitations of the five papers (fisheye,
  non-rigid scenes, quadratic scaling, scale ambiguity, feed-forward vs
  optimization gap). I trusted this section more than any other.
- **Impact / Reading guide — 3/5, 1/5.** Impact claims "foundation backbone"
  status I cannot judge. Reading guide: "Read in this order if DUSt3R is
  unfamiliar: first the DUSt3R paper" — again, an explainer that sends me to
  another paper first.
- **Glossary — 3/5.** Point map, bundle adjustment, SfM entries are good, but
  "Plücker rays" and "Chamfer distance" I still half-understand, and the
  glossary comes after 4000 words.

### 3. Can I explain it / sketch it?

Explain to a friend: **the headline only** ("one network turns photos into 3D,
fast"). I cannot explain *how* alternating attention works or why predicting
redundant outputs helps. Sketch: **no**. I have never seen a point map, a depth
map, or a camera parameter drawn. A single figure — photos on the left, a 3D
point cloud on the right, with arrows for camera/depth/tracks — would have
carried most of the paper for me.

Missing: (1) an input→output figure (photos → point cloud); (2) a one-paragraph
"SfM in 30 seconds" primer before the Problem; (3) Alternating-Attention drawn
as two alternating layers (within-photo, then across-photos); (4) a plain-words
sentence per experiment ("camera pose: 85 vs 76 for the best old method, 40×
faster"); (5) a "what to remember" box — for VGGT it is just: one transformer,
all quantities at once, no optimization, 0.2 s.

### 4. My 3 questions

1. What does the model actually *output* for one photo, in terms I can picture?
   What is a point map as an image?
2. Why does attention need to alternate between within-frame and global? Why
   not just let all tokens attend to all tokens?
3. If adding bundle adjustment on top still improves it a lot (93.5 vs 85.3),
   in what sense did VGGT "replace" optimization?

---

## General section

### First impression / would I know where to start?

No. The home page is a wall of 51 equally-weighted 2025 papers sorted newest
first. There is no "new here?" entry point, no difficulty-based path, no
"read ResNet and Attention first" guidance, and the cards' TL;DRs are already at
expert density (the first card's is fine; MegaSaM's is a paragraph of jargon).
I opened ResNet and Attention only because the prompt told me to — a real
visitor would have clicked something, skimmed, and left. The difficulty dots
do not help: I do not know what makes 1/5 easy vs 3/5 hard, and a 1/5 paper
("Recognizing Every Voice") still has a TL;DR full of ASR jargon. The search
box is good; the "Award winners only" filter is good; everything else on the
home page assumes I already know the field well enough to filter it.

### Visual design and readability

What works: clean cards, clear section headings, a sticky Contents sidebar on
paper pages, a light TL;DR callout box, a dark-mode toggle, generous line
height, and (in screenshots) clean KaTeX rendering. The pages look professional
and trustworthy.

What fails me: **every paper page is one long scroll of dense prose cards, with
no figures, diagrams, tables of "what to remember", or callout boxes after the
TL;DR.** Method sections run 1,000–2,000 words in a single unbroken block
(VGGT's Method alone is longer than many textbooks chapters). Paragraphs are
long, sentences carry three ideas, and numbers are piled up ("strides
(5,2,2,2,2,2,2) and kernel widths (10,3,3,3,3,2,2)") with no visual anchor.
There are no images at all — I checked the rendered pages and the page code:
only icons. For a non-native speaker, walls of text at this density are
discouraging, and I skimmed predictably: TL;DR → Why → Problem → (skim) Method
→ (skim) Experiments → Limitations → Glossary (backwards). The glossary is
consistently the most useful section and it is always last. The Contents
sidebar helps navigate, but it does not help me *decide* what to skip.

### Navigation

Papers ↔ About works. Prev/next paper links at the bottom of paper pages are
nice but arbitrary (chronological, not pedagogical: ResNet's neighbours are
Mask R-CNN and "Listen, Attend and Spell" — I had no idea what either was).
There is no "papers like this / prerequisites" linking, no progress tracking,
and the Reading guide repeatedly sends me back to the original paper, which
defeats the site's purpose for me. The `/` search shortcut is mentioned on the
About page only.

---

## TOP 10 concrete changes (ranked by impact)

1. **Add one diagram per paper, before Method.** A simple hand-drawn-style
   figure: ResNet plain vs residual block with the skip arrow; Attention
   encoder/decoder stack with one Q/K/V lookup highlighted; wav2vec 2.0's three
   boxes (CNN → Transformer → quantizer) with a masked span; DPO's RLHF
   pipeline vs one-loss pipeline; VGGT photos → point cloud. Even a crude SVG
   beats 500 words of prose. The Reading guides already *refer* to "Figure 1"
   — put a version of it on the page.
2. **Add a "In one sentence / In one picture" box under every TL;DR**, plus a
   "What to remember" (3 bullets) box at the end of Method. Example for
   Attention: "Every word looks at every other word and weighs relevance;
   remember: no recurrence, √d_k scaling, masking for the decoder." This is
   what I would quote to a friend; the site never gives me that.
3. **Move a "Terms used on this page" mini-glossary to the top** (or inline
   first-use definitions with a tooltip), instead of burying the full glossary
   at the bottom. First-use definitions for: BLEU, WER, mAP, AUC@30, top-1
   error, "frontier". Each needs one plain sentence and a scale ("human ≈ X,
   random ≈ Y").
4. **Rewrite Prerequisites as a 1-paragraph primer, not a checklist of papers I
   must know.** One sentence each ("CTC: aligning outputs to a transcript
   without knowing which frame produced which letter") and a "You can skip this
   page if..." line. For VGGT/wav2vec 2.0, add a "Start here instead" link to
   the prerequisite paper's explainer (Attention → Transformer background;
   VGGT → DUSt3R) rather than telling me to read the original paper.
5. **One worked numeric example per core idea.** Attention: 3 words, scores
   2/1/0 → softmax weights → output. ResNet: x=5, F(x)=1 → y=6; "if F learns
   0, y=x". DPO: one good/bad pair with actual log-probabilities and the loss
   computed. wav2vec 2.0: a masked span with 3 of 101 candidates shown.
   Formulas without numbers are where I stop reading.
6. **Split Method into short, titled steps with a "why" before each formula,**
   and cap paragraphs at ~4 sentences. VGGT's Method is one 2,000-word block;
   wav2vec 2.0's quantization module is a wall. The DPO four-step structure is
   the model to copy everywhere.
7. **Give every experiment table one plain sentence: "This table proves ___".**
   E.g. ResNet Table 2: "deeper residual beats shallower residual — depth now
   helps"; Attention Table 3: "more heads help, too many hurt, sinusoidal ≈
   learned". And add a "how good is this number?" scale wherever a metric
   appears (BLEU, WER, AUC).
8. **Re-order the home page for beginners:** a "Start here" row (ResNet,
   Attention, then DPO/wav2vec 2.0 with one plain-English hook each, e.g.
   "Why deep networks got worse, and the one-line fix"), then a difficulty
   filter that actually works ("1–2/5 only"), then the full list. Replace
   jargon TL;DRs on cards with a 15-word plain version, keeping the full TL;DR
   on the paper page.
9. **Add a 3-question self-check / "Can you explain it?" box at the end of
   Method** (not the PhD discussion questions, which I could not answer).
   Example: "In one sentence, why does dividing by √d_k help?" with a
   show-answer toggle. This converts skimming into checking, and gives me the
   friend-explanation the task asks for.
10. **Make Reading guides site-relative and honest about time/effort:**
    "First pass: 15 minutes — read TL;DR, Why, Problem, the diagram, and the
    'what to remember' box. Skip: Training details, Key equations 4–5, appendix
    tables." Do not tell a newbie to read the original paper's Section 3 as a
    first step; that is the paper, not an explainer. Also fix the small trust
    issues I noticed: VGGT's Prerequisites link to "vit-iclr2021" is a raw id
    that renders as plain text, and DPO's page failed to dump as text once
    (screenshot rendered fine, so likely a rendering-timing issue worth
    re-checking).

**Bottom line:** I finished ResNet (understood it), half-understood Attention
and DPO, and mostly skimmed wav2vec 2.0 and VGGT. The content underneath is
good — the glossary, limitations, and problem statements are genuinely well
written. But as a newbie I need pictures, numbers I can feel, and plain
sentences before formulas. Give me those, and I would come back and work
through the list; as it stands, I would bookmark it and never return.
